import { findVariable } from '@eslint-community/eslint-utils';
import type { Rule } from 'eslint';
import type { Type } from 'typescript';

import type { ParserServices } from './utils';

type Identifier = Extract<Rule.Node, { type: 'Identifier' }>;
type ObjectPattern = Extract<Rule.Node, { type: 'ObjectPattern' }>;

// Array methods that return the same elements.
const elementMethods = new Set([
    'at',
    'filter',
    'find',
    'findLast',
    'slice',
    'sort',
    'toReversed',
    'toSorted',
]);

// The expression a variable or destructuring pattern takes its value, or its array element, from.
function getSource({ parent }: Identifier | ObjectPattern): Rule.Node | undefined {
    if (parent.type === 'VariableDeclarator') {
        const loop = parent.parent.parent;
        return (parent.init ?? (loop?.type === 'ForOfStatement' ? loop.right : undefined)) as Rule.Node | undefined;
    }

    if (parent.type !== 'ArrowFunctionExpression' && parent.type !== 'FunctionExpression') return;
    const call = parent.parent;
    if (call.type === 'CallExpression' && call.callee.type === 'MemberExpression') return call.callee.object as Rule.Node;
}

function hasProperty(type: Type, name: string): boolean {
    return (type.isUnion() ? type.types : [type]).some((part) => part.getProperty(name));
}

export const noMongooseDocumentRest: Rule.RuleModule = {
    create(context) {
        const { sourceCode } = context;
        const services = sourceCode.parserServices as ParserServices;
        const checker = services.program.getTypeChecker();
        const getType = (node: unknown) => checker.getTypeAtLocation(services.esTreeNodeToTSNodeMap.get(node));
        const isDocument = (type: Type) => hasProperty(type, '$locals');

        function isReadFromDocument(node: Rule.Node): boolean {
            if (node.type === 'Identifier') {
                const name = findVariable(sourceCode.getScope(node), node)?.defs[0]?.name as Identifier | undefined;
                if (!name) return false;
                if (name.parent.type === 'Property') return isDocument(getType(name.parent.parent));
                const source = getSource(name);
                return !!source && isReadFromDocument(source);
            }

            if (node.type === 'MemberExpression') return isDocument(getType(node.object)) || isReadFromDocument(node.object as Rule.Node);
            if (node.type === 'CallExpression') {
                const { callee } = node;
                return callee.type === 'MemberExpression'
                  && callee.property.type === 'Identifier'
                  && elementMethods.has(callee.property.name)
                  && isReadFromDocument(callee.object as Rule.Node);
            }

            if (node.type === 'ChainExpression' || (node.type as string) === 'TSNonNullExpression') {
                return isReadFromDocument((node as unknown as { expression: Rule.Node }).expression);
            }

            return false;
        }

        // Models usually type subdocuments as plain objects. Their `_id` tells them apart from nested paths, which really are plain.
        function isSubdocument(pattern: ObjectPattern, type: Type): boolean {
            const source = getSource(pattern);
            return !!source && hasProperty(type, '_id') && isReadFromDocument(source);
        }

        return {
            'ObjectPattern > RestElement': function (node: Rule.Node) {
                const pattern = node.parent as ObjectPattern;
                const type = getType(pattern);
                if (!isDocument(type) && !isSubdocument(pattern, type)) return;
                context.report({
                    messageId: 'rest',
                    node,
                });
            },
        };
    },
    meta: {
        docs: {
            description: 'Disallow rest destructuring of Mongoose documents and subdocuments.',
            requiresTypeChecking: true,
        } as Rule.RuleMetaData['docs'],
        messages: { rest: 'The rest of a Mongoose document or subdocument holds only its internals (`$__`, `_doc`), not its fields. Call `.toObject()` on the document first and destructure the result.' },
        schema: [],
        type: 'problem',
    },
};
