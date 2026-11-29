import type { Rule } from 'eslint';
import ts from 'typescript';

import type { ParserServices } from './utils';
import { composablePattern } from './utils';

type CallNode = Extract<Rule.Node, { type: 'CallExpression' }>;
type FunctionNode = Extract<Rule.Node, { type: 'ArrowFunctionExpression' | 'FunctionExpression' }>;

const headComposables = new Set([
    'useHead',
    'useHeadSafe',
    'useSeoMeta',
    'useServerHead',
    'useServerHeadSafe',
    'useServerSeoMeta',
]);

// Functions nested in the body are skipped: calling the outer function does not run them.
function findCalledComposable(bodies: readonly ts.Node[]): string | undefined {
    let composable: string | undefined;
    const visit = (node: ts.Node): void => {
        if (composable || ts.isFunctionLike(node)) return;
        if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && composablePattern.test(node.expression.text)) {
            composable = node.expression.text;
            return;
        }

        ts.forEachChild(node, visit);
    };

    for (const body of bodies) {
        visit(body);
        if (composable) return composable;
    }
}

function getBody(node: ts.Node | undefined): ts.Node | undefined {
    if (node && ts.isFunctionLike(node) && 'body' in node) return node.body;
}

// Uses the callee's own declaration, so an annotated value is judged by what it holds, not by its type.
function getImplementationBodies(checker: ts.TypeChecker, call: ts.CallExpression): ts.Node[] {
    const callee = ts.isPropertyAccessExpression(call.expression) ? call.expression.name : call.expression;
    let symbol = checker.getSymbolAtLocation(callee);
    if (symbol && symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
    const declarations = symbol?.declarations ?? [];
    const values = declarations.map((declaration) => {
        if (ts.isVariableDeclaration(declaration) || ts.isPropertyAssignment(declaration)) return declaration.initializer;
        return getBody(declaration) && declaration;
    });

    if (values.some(Boolean)) {
        return values
            .map((value) => getBody(value))
            .filter((body) => body !== undefined);
    }

    // Nuxt auto-import globals are ambient `typeof import('...')['fn']` constants; only their type leads to the source.
    const declaration = checker.getResolvedSignature(call)?.getDeclaration();
    // An overload signature has no body; the implementation shares its symbol.
    const name = declaration && ts.isFunctionDeclaration(declaration) ? declaration.name : undefined;
    const implementations = name ? checker.getSymbolAtLocation(name)?.declarations ?? [] : [declaration];
    return implementations
        .map((implementation) => getBody(implementation))
        .filter((body) => body !== undefined);
}

export const noComposableInHeadGetter: Rule.RuleModule = {
    create(context) {
        // Type information is optional: without it, only composables called directly in a getter are reported.
        const services = context.sourceCode.parserServices as Partial<ParserServices> | undefined;
        const checker = services?.program?.getTypeChecker();
        const nodeMap = services?.esTreeNodeToTSNodeMap;
        const headCalls: Array<{ head: string; node: CallNode }> = [];
        const getters: Array<{ head: string; node: FunctionNode }> = [];

        // Functions in a head input run when the head is resolved after setup, except callbacks passed to other calls,
        // such as `.map()`, which run while the input is built; `computed()` getters are also evaluated later.
        function enterFunction(node: FunctionNode): void {
            const headCall = headCalls.at(-1);
            if (!headCall) return;
            const { parent } = node;
            if (
                parent.type === 'CallExpression'
                && parent !== headCall.node
                && (parent.callee.type !== 'Identifier' || parent.callee.name !== 'computed')
            ) return;

            getters.push({
                head: headCall.head,
                node,
            });
        }

        function exitFunction(node: FunctionNode): void {
            if (getters.at(-1)?.node === node) getters.pop();
        }

        function checkCall(node: CallNode, head: string): void {
            const { callee } = node;
            if (callee.type === 'Identifier' && composablePattern.test(callee.name)) {
                context.report({
                    data: {
                        composable: callee.name,
                        head,
                    },
                    messageId: 'getter',
                    node,
                });

                return;
            }

            if (!checker || !nodeMap) return;
            const composable = findCalledComposable(getImplementationBodies(checker, nodeMap.get(node) as ts.CallExpression));
            if (!composable) return;
            context.report({
                data: {
                    composable,
                    function: context.sourceCode.getText(callee),
                    head,
                },
                messageId: 'indirectGetter',
                node,
            });
        }

        return {
            'ArrowFunctionExpression': enterFunction,
            'ArrowFunctionExpression:exit': exitFunction,
            CallExpression(node) {
                const getter = getters.at(-1);
                if (getter) checkCall(node, getter.head);
                if (node.callee.type === 'Identifier' && headComposables.has(node.callee.name)) {
                    headCalls.push({
                        head: node.callee.name,
                        node,
                    });
                }
            },
            'CallExpression:exit': (node) => {
                if (headCalls.at(-1)?.node === node) headCalls.pop();
            },
            'FunctionExpression': enterFunction,
            'FunctionExpression:exit': exitFunction,
        };
    },
    meta: {
        docs: { description: 'Disallow calling composables inside `useHead`/`useSeoMeta` getters.' },
        messages: {
            getter: '`{{ composable }}()` runs when the `{{ head }}` getter is evaluated after setup, outside the component context. Call it in setup and use its result in the getter.',
            indirectGetter: '`{{ function }}()` calls `{{ composable }}()`, which runs when the `{{ head }}` getter is evaluated after setup, outside the component context. Get what it needs in setup, such as a function returned by a composable, and call that in the getter.',
        },
        schema: [],
        type: 'problem',
    },
};
