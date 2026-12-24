import { getStringIfConstant } from '@eslint-community/eslint-utils';
import type { Rule } from 'eslint';

export const noDuplicateTemplateRefs: Rule.RuleModule = {
    create(context) {
        const { sourceCode } = context;
        const firstLines = new Map<string, number>();
        return {
            CallExpression(node) {
                const [key] = node.arguments;
                if (!key || node.callee.type !== 'Identifier' || node.callee.name !== 'useTemplateRef') return;
                const name = getStringIfConstant(key, sourceCode.getScope(node));
                if (name === null) return;
                const firstLine = firstLines.get(name);
                if (firstLine === undefined) {
                    firstLines.set(name, node.loc!.start.line);
                    return;
                }

                context.report({
                    data: {
                        line: String(firstLine),
                        name,
                    },
                    messageId: 'duplicate',
                    node,
                });
            },
        };
    },
    meta: {
        docs: { description: 'Disallow calling `useTemplateRef()` twice with the same key in a component.' },
        messages: { duplicate: '`useTemplateRef(\'{{ name }}\')` is already called on line {{ line }}. The second call only warns in development but throws `Cannot redefine property` in production, which breaks the page. Reuse the first ref, or give the other element its own name.' },
        schema: [],
        type: 'problem',
    },
};
