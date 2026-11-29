import type { Rule } from 'eslint';
import type { SignatureDeclaration } from 'typescript';

import type { ParserServices } from './utils';
import { composablePattern } from './utils';
import { isReactiveProxy } from './vue-reactivity';

type FunctionNode = Extract<Rule.Node, { type: 'ArrowFunctionExpression' | 'FunctionDeclaration' | 'FunctionExpression' }>;

function isExportedComposable(node: FunctionNode): boolean {
    const { parent } = node;
    if (parent.type === 'ExportDefaultDeclaration') return true;
    if (node.type === 'FunctionDeclaration') {
        return parent.type === 'ExportNamedDeclaration' && !!node.id && composablePattern.test(node.id.name);
    }

    return parent.type === 'VariableDeclarator'
      && parent.id.type === 'Identifier'
      && composablePattern.test(parent.id.name)
      && parent.parent.parent?.type === 'ExportNamedDeclaration';
}

export const noReactiveComposableReturn: Rule.RuleModule = {
    create(context) {
        const services = context.sourceCode.parserServices as Partial<ParserServices> | undefined;
        if (!services?.program || !services.esTreeNodeToTSNodeMap) return {};
        const checker = services.program.getTypeChecker();
        const { esTreeNodeToTSNodeMap } = services;

        function check(node: FunctionNode): void {
            if (!isExportedComposable(node)) return;
            const signature = checker.getSignatureFromDeclaration(esTreeNodeToTSNodeMap.get(node) as SignatureDeclaration);
            if (!signature || !isReactiveProxy(checker, checker.getReturnTypeOfSignature(signature))) return;
            context.report({
                messageId: 'plainObject',
                node: node.type === 'FunctionDeclaration' && node.id ? node.id : node,
            });
        }

        return {
            ArrowFunctionExpression: check,
            FunctionDeclaration: check,
            FunctionExpression: check,
        };
    },
    meta: {
        docs: {
            description: 'Require exported composables to return a plain object of refs instead of a reactive proxy.',
            requiresTypeChecking: true,
        } as Rule.RuleMetaData['docs'],
        messages: { plainObject: 'Return a plain object of refs, as Vue recommends, so callers can destructure it without losing reactivity. A caller that wants property access can wrap the result in `reactive()`.' },
        schema: [],
        type: 'problem',
    },
};
