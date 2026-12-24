import { relative } from 'node:path';

import { findVariable } from '@eslint-community/eslint-utils';
import type {
    AST,
    Rule,
} from 'eslint';
import { objectEntries } from 'ts-extras';
import ts from 'typescript';
import type {
    Expression,
    Type,
    TypeChecker,
    TypeReference,
} from 'typescript';

import type { ParserServices } from '../utils';

import {
    createDateMathAnalyzer,
    receiverTypes,
} from './date-math';

type CallNode = Extract<Rule.Node, { type: 'CallExpression' }>;
type ProvidedName = keyof typeof importSources;

interface AutoImport {
    source: string;
    type: Type;
}

interface CallPrefixEdit {
    provides?: ProvidedName | undefined;
    range: AST.Range;
    text: string;
}

interface Plan {
    edit?: CallPrefixEdit;
    replacement: string;
    returnsDate: boolean;
}

const importSources = {
    EnhancedDate: '@kikiutils/shared/classes/enhanced-date',
    formatDate: '@kikiutils/shared/datetime',
} as const;

// EnhancedDate mirrors these date-fns functions with the date as `this` and the remaining arguments, options included.
const instanceMethods = new Set([
    ...[
        'Days',
        'Hours',
        'Milliseconds',
        'Minutes',
        'Months',
        'Seconds',
        'Weeks',
        'Years',
    ].flatMap((unit) => [
        `add${unit}`,
        `sub${unit}`,
    ]),
    ...[
        'Day',
        'Minute',
        'Month',
        'Week',
    ].flatMap((unit) => [
        `endOf${unit}`,
        `startOf${unit}`,
    ]),
    'differenceInCalendarDays',
    'differenceInCalendarWeeks',
    'differenceInMinutes',
    'differenceInSeconds',
    'format',
    'formatDistanceToNow',
    'getUnixTime',
    'isAfter',
    'isBefore',
    'isEqual',
    'isFuture',
    'isSameDay',
    'isSameMinute',
    'isToday',
    'isTomorrow',
    'isValid',
]);

const staticMethods = new Map<string, string>(objectEntries({
    endOfToday: 'endOfToday',
    endOfTomorrow: 'endOfTomorrow',
    endOfYesterday: 'endOfYesterday',
    fromUnixTime: 'fromUnixSeconds',
    max: 'max',
    min: 'min',
    parse: 'fromFormat',
    parseISO: 'fromISO',
    startOfToday: 'startOfToday',
    startOfTomorrow: 'startOfTomorrow',
    startOfYesterday: 'startOfYesterday',
}));

// Nuxt transforms `app/`, and Nitro `server/`. The app's TypeScript program also declares auto-imports for service workers, unit tests and layers' `shared/`, which run without that transform.
const autoImportFilePattern = /(?:^|[/\\])(?:app|server)[/\\](?!(?:.*[/\\])?service-worker[/\\]|.*\.(?:spec|test)\.)/;

// `date-fns/fp` is curried and `date-fns/locale` has no date functions; `formatDate` is date-fns' alias of `format`.
function getDateFnsName(source: string, importedName: string): string | undefined {
    let name = importedName;
    if (source !== 'date-fns') {
        if (!source.startsWith('date-fns/') || /^date-fns\/(?:fp|locale)(?:\/|$)/.test(source)) return;
        if (importedName === 'default') name = source.slice('date-fns/'.length);
    }

    return name === 'formatDate' ? 'format' : name;
}

// Any other subclass, such as `TZDate`, may calculate in a time zone of its own.
function isForeignDate(checker: TypeChecker, type: Type): boolean {
    if (type.isUnionOrIntersection()) return type.types.some((part) => isForeignDate(checker, part));
    const target = (type as TypeReference).target ?? type;
    if (isKnownDate(type) || !target.isClassOrInterface()) return false;
    return checker.getBaseTypes(target).some((base) => base.getSymbol()?.getName() === 'Date' || isForeignDate(checker, base));
}

function isKnownDate(type: Type): boolean {
    const name = type.getSymbol()?.getName();
    return name === 'Date' || name === 'EnhancedDate';
}

function isTypeImport(node: unknown): boolean {
    return (node as { importKind?: string }).importKind === 'type';
}

export const preferEnhancedDate: Rule.RuleModule = {
    create(context) {
        const { sourceCode } = context;
        const services = sourceCode.parserServices as Partial<ParserServices> | undefined;
        // Optional: without types, receivers are always wrapped, and ambiguous arithmetic is skipped or reported without a fix.
        const checker = services?.program?.getTypeChecker();
        const nodeMap = services?.esTreeNodeToTSNodeMap;
        const dateFnsCalls = new Map<CallNode, string>();
        const plans = new Map<CallNode, Plan | undefined>();

        function getType(node: Rule.Node): Type | undefined {
            return checker && nodeMap && checker.getTypeAtLocation(nodeMap.get(node));
        }

        // A property may hold a plain Date despite its type: by default, vue-tsc does not check what a component's `v-model` writes to a ref.
        function isEnhancedDate(node: Rule.Node): boolean {
            let value = node;
            while (/^(?:Chain|TSAs|TSNonNull|TSSatisfies)Expression$/.test(value.type)) value = (value as unknown as { expression: Rule.Node }).expression;
            return /^(?:Call|New)Expression$|^Identifier$/.test(value.type) && getType(node)?.getSymbol()?.getName() === 'EnhancedDate';
        }

        function isNativeDate(node: Rule.Node): boolean {
            if (node.type !== 'Identifier' || node.name !== 'Date') return false;
            // Value references skip type-only declarations; anything else declared as `Date` is not the global.
            const definitions = findVariable(sourceCode.getScope(node), 'Date')?.defs ?? [];
            return definitions.every((definition) => definition.type === 'ImportBinding' && isTypeImport(definition.parent));
        }

        function isKnownDateCreation(node: Rule.Node): boolean {
            return node.type === 'NewExpression'
              && node.callee.type === 'Identifier'
              && (node.callee.name === 'EnhancedDate' || isNativeDate(node.callee as Rule.Node));
        }

        const analyzeDateMath = createDateMathAnalyzer(
            sourceCode,
            {
                getType,
                isEnhancedDate,
                isKnownDate: (node) => {
                    const type = getType(node);
                    return isKnownDateCreation(node) || (!!type && isKnownDate(type));
                },
                isKnownDateCreation,
                isNativeDate,
            },
        );

        // date-fns calculates with the class of its date and returns the same class, unless the `in` option names another; EnhancedDate would replace either with the system time zone.
        function usesForeignDate(node: Rule.Node): boolean {
            const type = getType(node);
            if (checker && type && isForeignDate(checker, type)) return true;
            if (node.type === 'NewExpression') return !isKnownDateCreation(node);
            // Any argument: with a timestamp first, `isSameDay()` and the calendar differences take the class of the other date.
            return node.type === 'CallExpression' && dateFnsCalls.has(node) && node.arguments.some((argument) => usesForeignDate(argument as Rule.Node));
        }

        const unresolved: Partial<Record<ProvidedName, boolean>> = {};
        const imports: Partial<Record<ProvidedName, Rule.Fix>> = {};
        const autoImports = new Map<ProvidedName, AutoImport | undefined>();

        // Nuxt and Nitro declare each auto-import as a global `const name: typeof import('source').name`; the project may provide its own `formatDate` that way.
        function getAutoImport(node: Rule.Node, name: ProvidedName): AutoImport | undefined {
            if (!checker || !nodeMap) return;
            if (!autoImports.has(name)) {
                const location = nodeMap.get(node);
                const symbol = checker.getSymbolsInScope(location, ts.SymbolFlags.Value).find((candidate) => candidate.name === name);
                const declaration = symbol?.valueDeclaration;
                const typeNode = declaration && ts.isVariableDeclaration(declaration) ? declaration.type : undefined;
                const source = typeNode && ts.isImportTypeNode(typeNode) && ts.isLiteralTypeNode(typeNode.argument) ? typeNode.argument.literal : undefined;
                autoImports.set(
                    name,
                    source && ts.isStringLiteral(source)
                        ? {
                            source: source.text,
                            type: checker.getTypeOfSymbolAtLocation(symbol!, location),
                        }
                        : undefined,
                );
            }

            return autoImports.get(name);
        }

        // Nuxt auto-imports can appear as unresolved references during linting.
        function hasUnresolvedReference(name: ProvidedName): boolean {
            return unresolved[name] ??= sourceCode.scopeManager.globalScope!.through.some((reference) => reference.identifier.name === name);
        }

        function createImport(fixer: Rule.RuleFixer, name: ProvidedName): Rule.Fix {
            const { body } = sourceCode.ast;
            const importText = `import { ${name} } from '${importSources[name]}';`;
            const lastImport = body.findLast((statement) => statement.type === 'ImportDeclaration');
            if (lastImport) {
                // A trailing comment, such as `// eslint-disable-line`, stays on the import it belongs to.
                const after = sourceCode.getTokenAfter(lastImport, { includeComments: true });
                const isTrailingComment = (after?.type === 'Block' || after?.type === 'Line') && after.loc!.start.line === lastImport.loc!.end.line;
                return fixer.insertTextAfterRange((isTrailingComment ? after : lastImport).range!, `\n${importText}`);
            }

            const lastDirective = body.findLast((statement) => 'directive' in statement && !!statement.directive);
            if (lastDirective) return fixer.insertTextAfter(lastDirective, `\n\n${importText}`);
            // Comments directly above the first statement, such as JSDoc or `eslint-disable-next-line`, stay attached to it.
            const [first] = body;
            let range = first!.range!;
            let line = first!.loc!.start.line;
            for (const comment of sourceCode.getCommentsBefore(first!).toReversed()) {
                if ((comment.type as string) === 'Shebang' || comment.loc!.end.line + 1 < line) break;
                range = comment.range!;
                line = comment.loc!.start.line;
            }

            return fixer.insertTextBeforeRange(range, `${importText}\n\n`);
        }

        // Another local, date-fns, global or auto-imported `formatDate` may take other arguments, so those files keep the wrapper.
        function isSharedFormatDateAvailable(node: Rule.Node): boolean {
            const definitions = findVariable(sourceCode.getScope(node), 'formatDate')?.defs;
            if (!definitions) {
                // Templates may use the auto-import as well, which an import of another `formatDate` would replace.
                const autoImport = getAutoImport(node, 'formatDate');
                return autoImport ? autoImport.source === importSources.formatDate : !hasUnresolvedReference('formatDate');
            }

            return definitions.length > 0 && definitions.every((definition) => definition.type === 'ImportBinding'
              && (definition.parent as unknown as { source: { value: unknown } }).source.value === importSources.formatDate);
        }

        // An unrelated class, function or parameter may share the name; re-exports of the shared class stay usable.
        function isUnrelatedEnhancedDate(node: Rule.Node): boolean {
            const [definition] = findVariable(sourceCode.getScope(node), 'EnhancedDate')?.defs ?? [];
            const type = definition ? getType(definition.name as Rule.Node) : getAutoImport(node, 'EnhancedDate')?.type;
            if (!type || type.flags & ts.TypeFlags.Any) return false;
            return ![
                type,
                ...type.getConstructSignatures().map((signature) => signature.getReturnType()),
            ].some((candidate) => candidate.getProperty('startOfDay'));
        }

        // `ref(new EnhancedDate())` would narrow an inferred `Ref<Date>`, although components and other code still write plain dates to it.
        function keepRefType(node: Rule.Node, fixer: Rule.RuleFixer): Rule.Fix[] {
            // In a JavaScript `<script>`, `ref<Date>(…)` would parse as comparisons.
            if (!checker || !nodeMap || (context.filename.endsWith('.vue') && !/<script\b[^>]*\slang=["']tsx?["']/.test(sourceCode.text))) return [];
            let value = node;
            let call = value.parent;
            while (call?.type === 'CallExpression' && dateFnsCalls.has(call) && call.arguments[0] === value) {
                value = call;
                call = value.parent;
            }

            if (
                call?.type !== 'CallExpression'
                || call.arguments[0] !== value
                || call.callee.type !== 'Identifier'
                || !/^(?:ref|shallowRef)$/.test(call.callee.name)
                || (call as { typeArguments?: unknown }).typeArguments
            ) return [];

            const location = nodeMap.get(call) as Expression;
            const property = checker.getTypeAtLocation(location).getProperty('value');
            const isInferredDate = !!property
              && !checker.getContextualType(location)
              && checker.getTypeOfSymbolAtLocation(property, location).getSymbol()?.getName() === 'Date';

            return isInferredDate ? [fixer.insertTextAfter(call.callee, '<Date>')] : [];
        }

        function withProvided(node: Rule.Node, fixer: Rule.RuleFixer, name: ProvidedName, fix: Rule.Fix[]) {
            if (name === 'EnhancedDate' && isUnrelatedEnhancedDate(node)) return null;
            const variable = findVariable(sourceCode.getScope(node), name);
            if (variable) {
                // Configured globals have no definitions.
                const isValue = variable.defs.every((definition) => definition.type !== 'ImportBinding' || (!isTypeImport(definition.node) && !isTypeImport(definition.parent)));
                return isValue ? fix : null;
            }

            const isAutoImported = autoImportFilePattern.test(relative(context.cwd, context.filename)) && !!getAutoImport(node, name);
            if (hasUnresolvedReference(name) || isAutoImported) return fix;
            // Configs often parse CommonJS files as modules, so the extension decides as well.
            if (sourceCode.ast.sourceType !== 'module' || /\.c[jt]s$/.test(context.filename)) return null;
            return [
                ...fix,
                imports[name] ??= createImport(fixer, name),
            ];
        }

        function getArgumentTokensWithParens(node: Rule.Node, openParen: AST.Token): [AST.Token, AST.Token] {
            let first = sourceCode.getFirstToken(node)!;
            let last = sourceCode.getLastToken(node)!;
            for (;;) {
                const before = sourceCode.getTokenBefore(first)!;
                const after = sourceCode.getTokenAfter(last)!;
                if (before === openParen || before.value !== '(' || after.value !== ')') break;
                first = before;
                last = after;
            }

            return [
                first,
                last,
            ];
        }

        function getPlan(node: CallNode): Plan | undefined {
            if (plans.has(node)) return plans.get(node);
            const plan = createPlan(node, dateFnsCalls.get(node)!);
            plans.set(node, plan);
            return plan;
        }

        function createPlan(node: CallNode, name: string): Plan | undefined {
            if (node.optional || node.arguments.some((argument) => argument.type === 'SpreadElement')) return;
            const openParen = sourceCode.getTokenAfter(node.callee, (token) => token.value === '(')!;
            const staticMethod = staticMethods.get(name);
            if (staticMethod) {
                // `fromUnixSeconds()` takes no options; `fromUnixTime()` options only pick the returned Date class.
                if ((name === 'fromUnixTime' && node.arguments.length > 1) || usesForeignDate(node)) return;
                return {
                    edit: {
                        provides: 'EnhancedDate',
                        range: [
                            node.range![0],
                            openParen.range[0],
                        ],
                        text: `EnhancedDate.${staticMethod}`,
                    },
                    replacement: `EnhancedDate.${staticMethod}()`,
                    returnsDate: true,
                };
            }

            const [target, ...rest] = node.arguments as Rule.Node[];
            if (!target || !instanceMethods.has(name)) return;
            const inner = target.type === 'CallExpression' && dateFnsCalls.has(target) ? getPlan(target) : undefined;
            const innerEdit = inner?.returnsDate ? inner.edit : undefined;
            const isNewDate = isKnownDateCreation(target);
            const isFresh = !!innerEdit || isNewDate;
            const isExisting = !isFresh && isEnhancedDate(target);
            const isWrapped = !isFresh && !isExisting;
            // date-fns `isValid()` is false for anything but a Date or number, which a wrapper would parse instead.
            if (name === 'isValid' && isWrapped) return;
            if (name === 'format' && isWrapped && isSharedFormatDateAvailable(node)) {
                return {
                    edit: {
                        provides: 'formatDate',
                        range: [
                            node.range![0],
                            openParen.range[0],
                        ],
                        text: 'formatDate',
                    },
                    replacement: 'formatDate()',
                    returnsDate: false,
                };
            }

            if (usesForeignDate(node)) return;
            const [firstToken, lastToken] = getArgumentTokensWithParens(target, openParen);
            const targetText = sourceCode.text.slice(firstToken.range[0], lastToken.range[1]);
            const closeParen = sourceCode.getLastToken(node)!;
            const separator = rest.length ? sourceCode.getTokenAfter(lastToken)! : closeParen;
            const hasLostComments = sourceCode.commentsExistBetween(openParen, firstToken) || sourceCode.commentsExistBetween(lastToken, separator);
            // A wrapper copies the date before an awaited argument settles, while date-fns reads it afterwards.
            const awaitsLater = isWrapped && rest.some((argument) => sourceCode.getFirstToken(argument, (token) => token.value === 'await' || token.value === 'yield'));
            const replacement = `${isWrapped ? 'new EnhancedDate(date)' : 'date'}.${name}()`;
            const returnsDate = /^(?:add|endOf|startOf|sub)[A-Z]/.test(name);
            if (hasLostComments || awaitsLater) {
                return {
                    replacement,
                    returnsDate,
                };
            }

            let receiver = `new EnhancedDate(${targetText})`;
            if (innerEdit) {
                receiver = sourceCode.text.slice(firstToken.range[0], target.range![0]) + innerEdit.text + sourceCode.text.slice(innerEdit.range[1], lastToken.range[1]);
                // The outer fix now includes the inner edit. Reporting both would let their import insertions overlap.
                delete inner!.edit;
            } else if (target.type === 'NewExpression' && isNewDate) {
                const callee = target.callee as Rule.Node;
                receiver = `new EnhancedDate${sourceCode.text.slice(callee.range![1], target.range![1]) || '()'}`;
            } else if (isExisting) {
                const isParenthesized = firstToken !== sourceCode.getFirstToken(target);
                receiver = receiverTypes.has(target.type) || isParenthesized ? targetText : `(${targetText})`;
            }

            return {
                edit: {
                    provides: innerEdit ? innerEdit.provides : isExisting ? undefined : 'EnhancedDate',
                    range: [
                        node.range![0],
                        rest.length ? sourceCode.getTokenAfter(separator, { includeComments: true })!.range![0] : closeParen.range[1],
                    ],
                    text: `${receiver}.${name}${rest.length ? '(' : '()'}`,
                },
                replacement,
                returnsDate,
            };
        }

        function reportDateFnsCall(node: CallNode, name: string): void {
            const plan = plans.get(node);
            if (!plan) return;
            const { edit } = plan;
            context.report({
                data: {
                    name,
                    replacement: plan.replacement,
                },
                fix: edit
                    ? (fixer) => {
                        const fix = [
                            fixer.replaceTextRange(edit.range, edit.text),
                            ...keepRefType(node, fixer),
                        ];

                        return edit.provides ? withProvided(node, fixer, edit.provides, fix) : fix;
                    }
                    : null,
                messageId: 'dateFns',
                node,
            });
        }

        function checkNativeDateReference(identifier: Rule.Node): void {
            const parent = identifier.parent!;
            const isCallee = (parent.type === 'CallExpression' || parent.type === 'NewExpression') && parent.callee === identifier;
            if (isCallee && parent.type === 'CallExpression') {
                context.report({
                    messageId: 'dateCall',
                    node: parent,
                });

                return;
            }

            // EnhancedDate inherits the static Date methods, so rewriting those calls would only add an import.
            if (!isCallee) return;
            context.report({
                fix: (fixer) => withProvided(
                    parent,
                    fixer,
                    'EnhancedDate',
                    [
                        fixer.replaceText(identifier, 'EnhancedDate'),
                        ...keepRefType(parent, fixer),
                    ],
                ),
                messageId: 'date',
                node: parent,
            });
        }

        function checkNamespaceReference(identifier: Rule.Node): void {
            const parent = identifier.parent!;
            if (
                parent.type !== 'MemberExpression'
                || parent.object !== identifier
                || parent.computed
                || parent.optional
                || parent.property.type !== 'Identifier'
            ) return;

            const call = parent.parent;
            if (call.type === 'CallExpression' && call.callee === parent) dateFnsCalls.set(call, getDateFnsName('date-fns', parent.property.name)!);
        }

        return {
            'ImportDeclaration': (node) => {
                const source = node.source.value;
                if (isTypeImport(node) || typeof source !== 'string') return;
                for (const specifier of node.specifiers) {
                    if (isTypeImport(specifier)) continue;
                    let name: string | undefined;
                    if (specifier.type !== 'ImportNamespaceSpecifier') {
                        const { imported } = specifier as { imported?: { name?: string; value?: unknown } };
                        name = getDateFnsName(source, imported ? imported.name ?? String(imported.value) : 'default');
                        if (!name) continue;
                    } else if (source !== 'date-fns') continue;

                    for (const { references } of sourceCode.getDeclaredVariables(specifier)) {
                        for (const reference of references) {
                            const identifier = reference.identifier as Rule.Node;
                            const parent = identifier.parent!;
                            if (!name) checkNamespaceReference(identifier);
                            else if (parent.type === 'CallExpression' && parent.callee === identifier) dateFnsCalls.set(parent, name);
                        }
                    }
                }
            },
            // Native `Date` creation is renamed first, so its arithmetic is reported in the next fix pass.
            'NewExpression': (node) => {
                if (node.callee.type !== 'Identifier' || node.callee.name !== 'EnhancedDate' || isUnrelatedEnhancedDate(node)) return;
                const math = analyzeDateMath(node);
                if (!math) return;
                context.report({
                    data: { replacement: math.text },
                    fix: math.isFixable ? (fixer) => fixer.replaceText(node, math.text) : null,
                    messageId: math.isIncompleteEnd ? 'incompleteEnd' : 'dateMath',
                    node,
                });
            },
            'Program:exit': () => {
                // Outer calls can absorb inner edits regardless of the order of the date-fns imports.
                for (const node of dateFnsCalls.keys()) getPlan(node);
                for (const [node, name] of dateFnsCalls) reportDateFnsCall(node, name);
                const { globalScope } = sourceCode.scopeManager;
                const references = globalScope!.set.get('Date')?.references
                  ?? globalScope!.through.filter((reference) => reference.identifier.name === 'Date');

                for (const reference of references) {
                    // typescript-eslint also resolves `: Date` annotations here; only value references create dates.
                    if ((reference as { isValueReference?: boolean }).isValueReference === false) continue;
                    checkNativeDateReference(reference.identifier as Rule.Node);
                }
            },
        };
    },
    meta: {
        docs: { description: 'Prefer `EnhancedDate` from `@kikiutils/shared` over native `Date` creation, the date-fns functions it wraps and manual date arithmetic.' },
        fixable: 'code',
        messages: {
            date: 'Use `EnhancedDate` instead of `Date`: it is a drop-in subclass with chainable date-fns methods. Disable this line only where a plain `Date` is required.',
            dateCall: '`Date()` returns a string; use `new EnhancedDate().toString()` instead.',
            dateFns: 'Use `{{ replacement }}` instead of date-fns `{{ name }}()` to keep date handling on `EnhancedDate`.',
            dateMath: 'Use `{{ replacement }}` instead of manual date arithmetic. For calendar days, use `addDays()` or `subDays()`: they keep the local time across DST changes, unlike multiples of 24 hours.',
            incompleteEnd: 'This end of day leaves out its last moments. Use `{{ replacement }}`, which ends at 23:59:59.999.',
        },
        schema: [],
        type: 'suggestion',
    },
};
