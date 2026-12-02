import type {
    AST,
    Rule,
} from 'eslint';

import type { TokenStore } from './utils';
import {
    defineScriptAndTemplateVisitors,
    insertNewlines,
    isMemberNamed,
} from './utils';

type CallNode = Extract<Rule.Node, { type: 'CallExpression' | 'NewExpression' }> & { typeArguments?: Rule.Node };
type FunctionNode = Extract<
    Rule.Node,
    { type: 'ArrowFunctionExpression' | 'FunctionDeclaration' | 'FunctionExpression' }
>;

type ListItem = CallNode['arguments'][number] | FunctionNode['params'][number];

function isTestCall(callee: CallNode['callee']): boolean {
    let target = callee;
    if (target.type === 'CallExpression') {
        if (!isMemberNamed(target.callee, 'for')) return false;
        target = target.callee.object;
    }

    if (isMemberNamed(target, 'concurrent')) target = target.object;
    return target.type === 'Identifier' && (target.name === 'describe' || target.name === 'it');
}

export const consistentParameterLayout: Rule.RuleModule = {
    create(context) {
        const options = context.options[0] as undefined | { compactTestCalls?: boolean };
        const compactTestCalls = options?.compactTestCalls === true;

        function createVisitor(tokenStore: TokenStore, isTemplate: boolean): Rule.RuleListener {
            const getCallOpeningParen = (node: CallNode) => tokenStore.getTokenAfter(
                node.typeArguments ?? node.callee,
                (token) => token.type === 'Punctuator' && token.value === '(',
            );

            function checkTestCallLayout(node: CallNode): void {
                const items = node.arguments;
                if (!items.length) return;
                // Punctuation between two positions on the same line cannot introduce a multiline gap.
                if (
                    node.loc!.start.line === items[0]!.loc!.start.line
                    && items.every((item, index) => item.loc!.end.line === (items[index + 1]?.loc!.start.line ?? node.loc!.end.line))
                ) return;

                const openingParen = getCallOpeningParen(node)!;

                const closingParen = tokenStore.getLastToken(node)!;
                const previous = tokenStore.getTokenBefore(closingParen)!;
                const fixes: Rule.Fix[] = [];

                function collectGap(left: AST.Token, right: AST.Token, text: string): boolean {
                    // A boundary comment keeps the whole list in its original layout.
                    if (tokenStore.commentsExistBetween(left, right)) return false;
                    if (left.loc.end.line !== right.loc.start.line) {
                        fixes.push({
                            range: [
                                left.range[1],
                                right.range[0],
                            ],
                            text,
                        });
                    }

                    return true;
                }

                if (!collectGap(openingParen, tokenStore.getTokenAfter(openingParen)!, '') || !collectGap(previous, closingParen, '')) return;
                for (let index = 1; index < items.length; index++) {
                    const comma = tokenStore.getFirstTokenBetween(
                        items[index - 1]!,
                        items[index]!,
                        (token) => token.type === 'Punctuator' && token.value === ',',
                    )!;

                    if (!collectGap(tokenStore.getTokenBefore(comma)!, comma, '') || !collectGap(comma, tokenStore.getTokenAfter(comma)!, ' ')) return;
                }

                if (previous.value === ',' && !collectGap(tokenStore.getTokenBefore(previous)!, previous, '')) return;
                if (!fixes.length) return;
                context.report({
                    fix: () => fixes,
                    messageId: 'compactTestCall',
                    node,
                });
            }

            function checkParameterLayout(
                node: CallNode | FunctionNode,
                items: readonly ListItem[],
            ): void {
                const first = items[0];
                if (!first || node.loc!.start.line === node.loc!.end.line) return;
                const isSingleParameter = items.length === 1;

                // JSX argument layout belongs to the JSX formatting rules.
                const firstType: string = first.type;
                if (isSingleParameter && (firstType === 'JSXElement' || firstType === 'JSXFragment')) return;
                let openingParen;
                if (node.type === 'CallExpression' || node.type === 'NewExpression') {
                    openingParen = getCallOpeningParen(node);
                } else {
                    openingParen = tokenStore.getTokenBefore(first);
                }

                if (!openingParen || openingParen.value !== '(') return;
                // An unparenthesized arrow must not borrow its parent's delimiters.
                if (openingParen.range[0] < node.range![0]) return;
                const closingParen = node.type === 'CallExpression' || node.type === 'NewExpression'
                    ? tokenStore.getLastToken(node)
                    : tokenStore.getTokenAfter(items.at(-1)!, (token) => token.value === ')');

                if (!closingParen || openingParen.loc.start.line === closingParen.loc.end.line) return;
                const next = tokenStore.getTokenAfter(openingParen)!;
                if (isSingleParameter) {
                    if (closingParen.value !== ')') return;
                    const previous = tokenStore.getTokenBefore(closingParen)!;
                    const hasOpeningNewline = openingParen.loc.end.line !== next.loc.start.line;
                    const hasClosingNewline = previous.loc.end.line !== closingParen.loc.start.line;
                    if (hasOpeningNewline === hasClosingNewline) return;
                    if (
                        tokenStore.commentsExistBetween(openingParen, next)
                        || tokenStore.commentsExistBetween(previous.value === ',' ? tokenStore.getTokenBefore(previous)! : previous, closingParen)
                    ) return;

                    context.report({
                        fix: (fixer) => hasOpeningNewline
                            ? fixer.insertTextBefore(closingParen, '\n')
                            : fixer.insertTextAfter(openingParen, '\n'),
                        messageId: 'singleBoundary',
                        node,
                    });

                    return;
                }

                if (isTemplate) {
                    // Script list formatters do not traverse Vue template expressions.
                    const newlineOffsets: number[] = [];
                    if (openingParen.loc.end.line === next.loc.start.line) newlineOffsets.push(openingParen.range[1]);
                    for (let index = 1; index < items.length; index++) {
                        const item = items[index]!;
                        const comma = tokenStore.getFirstTokenBetween(items[index - 1]!, item, (token) => token.value === ',');

                        if (comma && comma.loc.end.line === tokenStore.getTokenAfter(comma)!.loc.start.line) {
                            newlineOffsets.push(comma.range[1]);
                        }
                    }

                    if (
                        closingParen.value === ')'
                        && tokenStore.getTokenBefore(closingParen)!.loc.end.line === closingParen.loc.start.line
                    ) newlineOffsets.push(closingParen.range[0]);

                    if (newlineOffsets.length) {
                        context.report({
                            fix: insertNewlines(newlineOffsets),
                            messageId: 'newline',
                            node: first,
                        });
                    }

                    return;
                }

                if (openingParen.loc.end.line !== next.loc.start.line) return;

                context.report({
                    fix: (fixer) => fixer.insertTextAfter(openingParen, '\n'),
                    messageId: 'newline',
                    node: first,
                });
            }

            return {
                ArrowFunctionExpression: (node) => checkParameterLayout(node, node.params),
                CallExpression: (node) => {
                    if (compactTestCalls && isTestCall(node.callee)) {
                        checkTestCallLayout(node);
                        return;
                    }

                    checkParameterLayout(node, node.arguments);
                },
                FunctionDeclaration: (node) => checkParameterLayout(node, node.params),
                FunctionExpression: (node) => checkParameterLayout(node, node.params),
                NewExpression: (node) => checkParameterLayout(node, node.arguments),
            };
        }

        return defineScriptAndTemplateVisitors(context.sourceCode, createVisitor);
    },
    meta: {
        docs: { description: 'Keep parameter boundaries consistent, expand multiline lists, and compact test calls.' },
        fixable: 'whitespace',
        messages: {
            compactTestCall: 'Keep test-call arguments beside their parentheses and each other.',
            newline: 'Start a multiline parameter list on a new line.',
            singleBoundary: 'Use matching newline boundaries around a single parameter.',
        },
        schema: [
            {
                additionalProperties: false,
                properties: { compactTestCalls: { type: 'boolean' } },
                type: 'object',
            },
        ],
        type: 'layout',
    },
};
