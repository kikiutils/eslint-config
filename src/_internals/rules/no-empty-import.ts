import type { Rule } from 'eslint';

export const noEmptyImport: Rule.RuleModule = {
    create(context) {
        const { sourceCode } = context;

        return {
            ImportDeclaration(node) {
                if (
                    node.specifiers.length
                    // `import type {} from 'x'` is the idiom for loading a module's type augmentations.
                    || (node as { importKind?: string }).importKind === 'type'
                    // `import 'x'` also has no specifiers.
                    || sourceCode.getTokenBefore(node.source)?.value !== 'from'
                ) return;

                // No fix: with `verbatimModuleSyntax` the import still runs the module, so only the author knows whether it is a leftover.
                context.report({
                    messageId: 'empty',
                    node,
                });
            },
        };
    },
    meta: {
        docs: { description: 'Disallow value imports with empty braces.' },
        messages: { empty: 'Remove this empty import. If the module is needed for its side effects, use `import \'x\'`; for its type augmentations, use `import type {} from \'x\'`.' },
        schema: [],
        type: 'problem',
    },
};
