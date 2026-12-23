import {
    findVariable,
    getStaticValue,
    hasSideEffect,
} from '@eslint-community/eslint-utils';
import type {
    Rule,
    SourceCode,
} from 'eslint';
import ts from 'typescript';

type BinaryNode = Extract<Rule.Node, { type: 'BinaryExpression' }>;
type NewNode = Extract<Rule.Node, { type: 'NewExpression' }>;

interface Amount {
    text: string;
    unit: 'Hours' | 'Milliseconds' | 'Minutes' | 'Seconds';
}

export interface DateMathReplacement {
    isFixable: boolean;
    isIncompleteEnd?: boolean;
    text: string;
}

interface DateTypes {
    getType: (node: Rule.Node) => ts.Type | undefined;
    isEnhancedDate: (node: Rule.Node) => boolean;
    isKnownDate: (node: Rule.Node) => boolean;
    isKnownDateCreation: (node: Rule.Node) => boolean;
    isNativeDate: (node: Rule.Node) => boolean;
}

interface Product {
    factors: Rule.Node[];
    scale: number;
}

interface Shift {
    amount: Rule.Node;
    sign: '+' | '-';
}

const unitMilliseconds = {
    day: 86_400_000,
    hour: 3_600_000,
    minute: 60_000,
    second: 1000,
    week: 604_800_000,
};

// Days are left out: `addDays()` follows the calendar, so it differs from fixed 24-hour steps across DST changes.
const amountUnits = [
    [
        'Hours',
        unitMilliseconds.hour,
    ],
    [
        'Minutes',
        unitMilliseconds.minute,
    ],
    [
        'Seconds',
        unitMilliseconds.second,
    ],
] as const;

const arithmeticOperators = new Set([
    '%',
    '*',
    '**',
    '+',
    '-',
    '/',
]);

// `MINUTE`, `dayMs` or `MILLISECONDS_PER_HOUR`, but not `REFRESH_INTERVAL_MS = 60_000`, whose name must stay in the code.
const unitNamePattern = /^(?:one_?|(?:milliseconds|millis|ms)_?(?:in|per)_?)?(second|minute|hour|day|week)s?(?:_?(?:in_?)?(?:milliseconds|millis|ms))?$/i;
// A larger literal is a moment, such as a custom epoch: as a length of time it would exceed three years.
const minTimestampLiteral = 1e11;

export const receiverTypes = new Set([
    'CallExpression',
    'Identifier',
    'MemberExpression',
    'NewExpression',
    'ThisExpression',
    'TSNonNullExpression',
]);

export function createDateMathAnalyzer(sourceCode: SourceCode, types: DateTypes) {
    function getText(node: Rule.Node): string {
        const text = sourceCode.getText(node);
        return node.type === 'SequenceExpression' ? `(${text})` : text;
    }

    // Keeps the parentheses the source has around an operand.
    function getOperandText(node: Rule.Node): string {
        const before = sourceCode.getTokenBefore(node);
        const after = sourceCode.getTokenAfter(node);
        return before?.value === '(' && after?.value === ')' ? `(${sourceCode.getText(node)})` : sourceCode.getText(node);
    }

    function getLiteralValue(node: Rule.Node): unknown {
        return getStaticValue(node)?.value;
    }

    function getUnitConstant(node: Rule.Node): number | undefined {
        const unit = unitNamePattern.exec(getName(node) ?? '')?.[1]?.toLowerCase() as keyof typeof unitMilliseconds | undefined;
        if (!unit || hasSideEffect(node, sourceCode)) return;
        const type = types.getType(node);
        const value = type?.isNumberLiteral() ? type.value : getStaticValue(node, sourceCode.getScope(node))?.value;
        return value === unitMilliseconds[unit] ? value : undefined;
    }

    // Only the left spine is split: a parenthesized right operand, as in `a * (b % c * 1000)`, has its own precedence.
    function getProduct(node: Rule.Node): Product {
        const value = getLiteralValue(node) ?? getUnitConstant(node);
        if (typeof value === 'number') {
            return {
                factors: [],
                scale: value,
            };
        }

        if (node.type !== 'BinaryExpression' || node.operator !== '*') {
            return {
                factors: [node],
                scale: 1,
            };
        }

        const left = getProduct(node.left as Rule.Node);
        const right = getProduct(node.right as Rule.Node);
        return right.factors.length
            ? {
                factors: [
                    ...left.factors,
                    node.right as Rule.Node,
                ],
                scale: left.scale,
            }
            : {
                factors: left.factors,
                scale: left.scale * right.scale,
            };
    }

    function getScaledText(factors: Rule.Node[], scale: number): string {
        if (!factors.length) return String(scale);
        if (scale === 1 && factors.length === 1) return getText(factors[0]!);
        const texts = factors.map(getOperandText);
        if (scale !== 1) texts.push(String(scale));
        return texts.join(' * ');
    }

    function getAmount(node: Rule.Node): Amount {
        const { factors, scale } = getProduct(node);
        const unit = scale && amountUnits.find(([, milliseconds]) => scale % milliseconds === 0);
        if (!unit) {
            return {
                text: getText(node),
                unit: 'Milliseconds',
            };
        }

        return {
            text: getScaledText(factors, scale / unit[1]),
            unit: unit[0],
        };
    }

    function getInitializer(node: Rule.Node): Rule.Node | undefined {
        if (node.type !== 'Identifier') return;
        const definition = findVariable(sourceCode.getScope(node), node.name)?.defs[0];
        if (definition?.type !== 'Variable' || definition.parent.kind !== 'const' || definition.node.id.type !== 'Identifier') return;
        // Following only earlier declarations ends on `const now = now - 1000`, which editors lint while it is being typed.
        return definition.node.range![1] < node.range![0] ? definition.node.init as Rule.Node : undefined;
    }

    function isDateClass(node: Rule.Node): boolean {
        return types.isNativeDate(node) || getName(node) === 'EnhancedDate';
    }

    /** Whether the number is known to be a moment rather than a length of time. */
    function isTimestamp(node: Rule.Node): boolean {
        if (node.type === 'Literal') return typeof node.value === 'number' && node.value >= minTimestampLiteral;
        const call = getMethodCall(node);
        if (call) {
            return call.name === 'getTime'
              || (call.name === 'valueOf' && types.isKnownDate(call.object))
              || (
                  [
                      'now',
                      'parse',
                      'UTC',
                  ].includes(call.name)
                  && isDateClass(call.object)
              );
        }

        if (isAdditive(node)) {
            const isLeft = isTimestamp(node.left as Rule.Node);
            return node.operator === '+' ? isLeft !== isTimestamp(node.right as Rule.Node) : isLeft && !isElapsedTime(node);
        }

        const initializer = getInitializer(node);
        return !!initializer && isTimestamp(initializer);
    }

    // `now - startedAt` and `now - timeoutMs` are the same to the type checker, so only a computed or constant amount counts as a length of time.
    function isDuration(node: Rule.Node): boolean {
        if (isTimestamp(node)) return false;
        if (node.type === 'BinaryExpression' && (node.operator === '*' || node.operator === '/')) return true;
        return typeof getStaticValue(node, sourceCode.getScope(node))?.value === 'number' || getUnitConstant(node) !== undefined;
    }

    function isElapsedTime(node: Rule.Node): boolean {
        return isAdditive(node) && (isElapsedTime(node.left as Rule.Node) || (node.operator === '-' && !isDuration(node.right as Rule.Node)));
    }

    function getKnownType(node: Rule.Node): ts.Type | undefined {
        const type = types.getType(node);
        return type && type.flags & ts.TypeFlags.Any ? undefined : type;
    }

    function isNumber(node: Rule.Node): boolean {
        const type = getKnownType(node);
        if (type) return !!(type.flags & ts.TypeFlags.NumberLike);
        return isTimestamp(node)
          || typeof getLiteralValue(node) === 'number'
          || (node.type === 'BinaryExpression' && node.operator !== '+');
    }

    function isNumericSum(node: BinaryNode): boolean {
        if (getKnownType(node)) return isNumber(node);
        const operands = [
            node.left,
            node.right,
        ] as Rule.Node[];

        // Unknown operands may be strings or `Date` objects, which `+` would concatenate; next to a timestamp, only a number makes sense.
        return operands.every(isNumber)
          || (operands.some(isTimestamp) && !operands.some((operand) => typeof getLiteralValue(operand) === 'string'));
    }

    function getReceiver(node: Rule.Node): string {
        if (types.isKnownDateCreation(node)) {
            const { callee } = node as NewNode;
            return `new EnhancedDate${sourceCode.text.slice(callee.range![1], node.range![1]) || '()'}`;
        }

        if (!types.isEnhancedDate(node)) return `new EnhancedDate(${getText(node)})`;
        return receiverTypes.has(node.type) ? getText(node) : `(${sourceCode.getText(node)})`;
    }

    function analyzeSum(node: BinaryNode): DateMathReplacement | undefined {
        if (isElapsedTime(node) || typeof getLiteralValue(node) === 'number') return;
        const left = node.left as Rule.Node;
        const right = node.right as Rule.Node;
        let base = left;
        let amountNode = right;
        if (node.operator === '+') {
            const isRightTimestamp = isTimestamp(right);
            if (!isNumericSum(node) || (isRightTimestamp && isTimestamp(left))) return;
            if (isRightTimestamp || (!isTimestamp(left) && (typeof getLiteralValue(left) === 'number' || getUnitConstant(left) !== undefined))) {
                base = right;
                amountNode = left;
            }
        }

        const amount = getAmount(amountNode);
        const call = getMethodCall(base);
        let receiver = `new EnhancedDate(${getText(base)})`;
        if (call?.name === 'now' && isDateClass(call.object)) receiver = 'new EnhancedDate()';
        // Without types, `getTime()` may belong to a clock or another date library.
        else if (call && (call.name === 'getTime' || call.name === 'valueOf') && types.isKnownDate(call.object)) receiver = getReceiver(call.object);

        return {
            // `-` turns a numeric string into a number, while the constructor parses it as a date.
            // Moving an amount behind its base also moves its side effects.
            isFixable: (node.operator === '+' || isNumber(base)) && (base === left || !hasSideEffect(amountNode, sourceCode)),
            text: `${receiver}.${node.operator === '+' ? 'add' : 'sub'}${amount.unit}(${amount.text})`,
        };
    }

    function analyzeTimestamp(node: Rule.Node): DateMathReplacement | undefined {
        if (isAdditive(node)) return analyzeSum(node);
        const { factors: [seconds, ...others], scale } = getProduct(node);
        if (!seconds || others.length || scale !== unitMilliseconds.second) return;
        // Computed seconds are mostly a length of time or a truncated timestamp, as in `Math.floor((end - start) / 1000) * 1000`.
        if (sourceCode.getTokens(seconds).some((token) => arithmeticOperators.has(token.value))) return;
        return {
            isFixable: true,
            text: `EnhancedDate.fromUnixSeconds(${getText(seconds)})`,
        };
    }

    /** Reads `date.getMonth() + 1 - i` as the date and its shifts. */
    function getShiftedPart(node: Rule.Node | undefined, getter: string): undefined | { date: Rule.Node; shifts: Shift[] } {
        if (!node) return;
        const call = getMethodCall(node);
        if (call?.name === getter && !call.arguments.length) {
            return {
                date: call.object,
                shifts: [],
            };
        }

        if (!isAdditive(node)) return;
        const part = getShiftedPart(node.left as Rule.Node, getter);
        const amount = node.right as Rule.Node;
        return part && {
            date: part.date,
            shifts: [
                ...part.shifts,
                {
                    amount,
                    sign: node.operator as '+' | '-',
                },
            ],
        };
    }

    // Literal shifts add up, so that `getMonth() + 1` with day 0 becomes the end of the same month.
    // Others stay apart: `- days - 1` also works for a numeric string, but `days + 1` would concatenate it.
    function getShiftCalls(shifts: Shift[], unit: string, literal = 0): string {
        let total = literal;
        let calls = '';
        for (const { amount, sign } of shifts) {
            const value = getLiteralValue(amount);
            if (typeof value === 'number') total += sign === '+' ? value : -value;
            else calls += `.${sign === '+' ? 'add' : 'sub'}${unit}(${getText(amount)})`;
        }

        return total ? `${calls}.${total > 0 ? 'add' : 'sub'}${unit}(${Math.abs(total)})` : calls;
    }

    function getDayEdge(time: unknown[]): undefined | { isEnd: boolean; isIncompleteEnd: boolean } {
        if (time.every((value) => value === 0)) {
            return {
                isEnd: false,
                isIncompleteEnd: false,
            };
        }

        const [
            hours,
            minutes,
            seconds = 0,
            milliseconds = 0,
        ] = time;

        if (hours !== 23 || minutes !== 59 || time.some((value) => typeof value !== 'number')) return;
        return {
            isEnd: true,
            isIncompleteEnd: seconds !== 59 || milliseconds !== 999,
        };
    }

    function analyzeCalendarParts(parts: Rule.Node[]): DateMathReplacement | undefined {
        const year = getShiftedPart(parts[0], 'getFullYear');
        const month = getShiftedPart(parts[1], 'getMonth');
        const edge = getDayEdge(parts.slice(3).map(getLiteralValue));
        if (!year || !month || !edge) return;
        const day = getShiftedPart(parts[2], 'getDate');
        const dayNumber = parts[2] ? getLiteralValue(parts[2]) : 1;
        const { date } = year;
        const dateText = sourceCode.getText(date);
        if (
            [
                month,
                day,
            ].some((part) => part && sourceCode.getText(part.date) !== dateText)
        ) return;

        if (!types.isKnownDate(date) && getKnownType(date)) return;
        const isPure = types.isKnownDateCreation(date)
            ? !(date as NewNode).arguments.some((argument) => hasSideEffect(argument, sourceCode))
            : !hasSideEffect(date, sourceCode);

        if (!isPure) return;
        let calls: string;
        if (day) {
            // `new Date()` rolls January 31 plus a month over to March, while `addMonths()` stops at the end of February.
            if (year.shifts.length || month.shifts.length) return;
            const dayCalls = getShiftCalls(day.shifts, 'Days');
            // `addDays()` keeps the time of day. Where DST skips the hour before midnight, a late one would land on the following day, so the shift starts from the start of the day.
            calls = `${dayCalls && `.startOfDay()${dayCalls}`}${edge.isEnd ? '.endOfDay()' : '.startOfDay()'}`;
        } else if (dayNumber === 1) {
            calls = `${getShiftCalls(year.shifts, 'Years')}${getShiftCalls(month.shifts, 'Months')}.startOfMonth()${edge.isEnd ? '.endOfDay()' : ''}`;
        } else if (dayNumber === 0) {
            calls = `${getShiftCalls(year.shifts, 'Years')}${getShiftCalls(month.shifts, 'Months', -1)}.endOfMonth()${edge.isEnd ? '' : '.startOfDay()'}`;
        } else return;

        return {
            // Several day shifts, as in `getDate() - (getDay() || 7) + 1`, usually have a clearer method such as `startOfWeek()`.
            isFixable: !edge.isIncompleteEnd && !(day && day.shifts.length > 1),
            isIncompleteEnd: edge.isIncompleteEnd,
            text: `${getReceiver(date)}${calls}`,
        };
    }

    return (node: NewNode): DateMathReplacement | undefined => {
        const parts = node.arguments as Rule.Node[];
        if (!parts.length || parts.some((part) => (part.type as string) === 'SpreadElement')) return;
        const replacement = parts.length === 1 ? analyzeTimestamp(parts[0]!) : analyzeCalendarParts(parts);
        return replacement && {
            ...replacement,
            // Methods read the date and their arguments in another order, so waiting in between could change either.
            isFixable: replacement.isFixable
              && !sourceCode.getCommentsInside(node).length
              && !sourceCode.getTokens(node).some((token) => token.value === 'await' || token.value === 'yield'),
        };
    };
}

function getMethodCall(node: Rule.Node) {
    if (node.type !== 'CallExpression' || node.optional || node.callee.type !== 'MemberExpression' || node.callee.optional) return;
    const name = getName(node.callee as Rule.Node);
    return name === undefined
        ? undefined
        : {
            arguments: node.arguments as Rule.Node[],
            name,
            object: node.callee.object as Rule.Node,
        };
}

function getName(node: Rule.Node): string | undefined {
    if (node.type === 'Identifier') return node.name;
    if (node.type === 'MemberExpression' && !node.computed && node.property.type === 'Identifier') return node.property.name;
}

function isAdditive(node: Rule.Node): node is BinaryNode {
    return node.type === 'BinaryExpression' && (node.operator === '+' || node.operator === '-');
}
