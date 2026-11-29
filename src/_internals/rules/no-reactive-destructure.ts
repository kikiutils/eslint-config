import type { Rule } from 'eslint';

import type { ParserServices } from './utils';
import { composablePattern } from './utils';
import { isReactiveProxy } from './vue-reactivity';

// Destructuring loses reactivity only where it runs once: at module or `<script setup>` top level, in a composable or in
// `setup()`. Callbacks such as event handlers or `computed()` getters read the current values on every call.
function runsOnce(node: Rule.Node): boolean {
    let current: null | Rule.Node = node.parent;
    while (current) {
        if (
            current.type === 'ArrowFunctionExpression'
            || current.type === 'FunctionDeclaration'
            || current.type === 'FunctionExpression'
        ) {
            const { parent } = current;
            const name = current.type === 'FunctionDeclaration'
                ? current.id?.name
                : parent.type === 'VariableDeclarator' && parent.id.type === 'Identifier'
                    ? parent.id.name
                    : parent.type === 'Property' && parent.key.type === 'Identifier'
                        ? parent.key.name
                        : undefined;

            return !!name && (name === 'setup' || composablePattern.test(name));
        }

        current = current.parent;
    }

    return true;
}

export const noReactiveDestructure: Rule.RuleModule = {
    create(context) {
        const services = context.sourceCode.parserServices as Partial<ParserServices> | undefined;
        if (!services?.program || !services.esTreeNodeToTSNodeMap) return {};
        const checker = services.program.getTypeChecker();
        const { esTreeNodeToTSNodeMap } = services;

        return {
            VariableDeclarator(node) {
                if (!node.init || (node.id.type !== 'ObjectPattern' && node.id.type !== 'ArrayPattern') || !runsOnce(node)) return;
                // `toRaw()` keeps the proxy's type but returns the raw object, so destructuring it is an intended snapshot.
                if (node.init.type === 'CallExpression' && node.init.callee.type === 'Identifier' && node.init.callee.name === 'toRaw') return;
                if (!isReactiveProxy(checker, checker.getTypeAtLocation(esTreeNodeToTSNodeMap.get(node.init)))) return;
                context.report({
                    messageId: 'destructure',
                    node: node.id,
                });
            },
        };
    },
    meta: {
        docs: {
            description: 'Disallow destructuring values created by Vue\'s reactive(), shallowReactive(), readonly() and proxyRefs().',
            requiresTypeChecking: true,
        } as Rule.RuleMetaData['docs'],
        messages: { destructure: 'Destructuring a reactive object reads each property once and loses reactivity. Keep the object and access its properties where they are needed.' },
        schema: [],
        type: 'problem',
    },
};
