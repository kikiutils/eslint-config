import type { Rule } from 'eslint';
import ts from 'typescript';
import type {
    SourceFile,
    Symbol as TypeScriptSymbol,
} from 'typescript';

import type { ParserServices } from './utils';

interface UnionNode {
    types: unknown[];
}

// Types from other files may be generated or belong to a package, so they cannot be rewritten here. Properties added by `ExclusifyUnion` have no declaration.
function isForbiddenKey(property: TypeScriptSymbol, sourceFile: SourceFile): boolean {
    return !!property.declarations?.some(
        (declaration) => ts.isPropertySignature(declaration)
          && !!declaration.questionToken
          && declaration.type?.kind === ts.SyntaxKind.NeverKeyword
          && declaration.getSourceFile() === sourceFile,
    );
}

export const preferExclusifyUnion: Rule.RuleModule = {
    create(context) {
        const { sourceCode } = context;
        const services = sourceCode.parserServices as ParserServices;
        const checker = services.program.getTypeChecker();

        // Vue's compiler resolves props without the type checker and fails on the conditional type behind `ExclusifyUnion`, except as the type of a single prop.
        function isPropsType(node: Rule.Node, visited = new Set<Rule.Node>()): boolean {
            for (let current: null | Rule.Node = node; current; current = current.parent) {
                if (visited.has(current)) return false;
                visited.add(current);
                if ((current.type as string) === 'TSPropertySignature') return false;
                if (current.type === 'CallExpression') return current.callee.type === 'Identifier' && current.callee.name === 'defineProps';
                if (
                    sourceCode
                        .getDeclaredVariables(current)
                        .some(({ references }) => references.some(({ identifier }) => isPropsType(identifier as Rule.Node, visited)))
                ) return true;
            }

            return false;
        }

        return {
            TSUnionType(node: Rule.Node) {
                const sourceFile = services.esTreeNodeToTSNodeMap.get(node).getSourceFile();
                const members = (node as unknown as UnionNode).types.map(
                    (member) => checker.getTypeAtLocation(services.esTreeNodeToTSNodeMap.get(member)).getProperties(),
                );

                const allowedKeys = new Set(members.flat().filter((property) => !isForbiddenKey(property, sourceFile)).map(({ name }) => name));
                const isExclusive = members.flat().some((property) => allowedKeys.has(property.name) && isForbiddenKey(property, sourceFile));
                if (!isExclusive || isPropsType(node)) return;
                context.report({
                    messageId: 'preferExclusifyUnion',
                    node,
                });
            },
        };
    },
    meta: {
        docs: {
            description: 'Prefer `ExclusifyUnion` from `type-fest` over hand-written `?: never` fields in a union.',
            requiresTypeChecking: true,
        } as Rule.RuleMetaData['docs'],
        messages: { preferExclusifyUnion: 'Wrap this union in `ExclusifyUnion` from `type-fest` and remove the `?: never` fields; it adds them to every member. If that leaves a member empty, use `RequireAllOrNone` or `RequireOneOrNone` instead. Keep the fields, with a disable comment, only if the type is recursive and TypeScript then reports a circular reference, or if it is the whole props type of a Vue `defineProps` in another file: Vue\'s compiler cannot resolve `ExclusifyUnion` there.' },
        schema: [],
        type: 'suggestion',
    },
};
