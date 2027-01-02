import { findVariable } from '@eslint-community/eslint-utils';
import type { Rule } from 'eslint';
import type { Type } from 'typescript';

import { hasProperty } from './utils';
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
function getSource(target: Identifier | ObjectPattern): Rule.Node | undefined {
    const parent = target.parent.type === 'ArrayPattern' ? target.parent.parent : target.parent;
    if (parent.type === 'VariableDeclarator') {
        const loop = parent.parent.parent;
        return (parent.init ?? (loop?.type === 'ForOfStatement' ? loop.right : undefined)) as Rule.Node | undefined;
    }

    if (parent.type !== 'ArrowFunctionExpression' && parent.type !== 'FunctionExpression') return;
    const call = parent.parent;
    if (call.type === 'CallExpression' && call.callee.type === 'MemberExpression') return call.callee.object as Rule.Node;
}

export const noMongooseRestSpread: Rule.RuleModule = {
    create(context) {
        const { sourceCode } = context;
        const services = sourceCode.parserServices as ParserServices;
        const isDocument = (type: Type) => hasProperty(type, '$locals');
        const report = (node: Rule.Node) => context.report({
            messageId: 'copy',
            node,
        });

        function isReadFromDocument(node: Rule.Node | undefined): boolean {
            if (!node) return false;
            if (node.type === 'Identifier') {
                const name = findVariable(sourceCode.getScope(node), node)?.defs[0]?.name as Identifier | undefined;
                if (!name) return false;
                if (name.parent.type === 'Property') return isDocument(services.getTypeAtLocation(name.parent.parent));
                return isReadFromDocument(getSource(name));
            }

            if (node.type === 'MemberExpression') return isDocument(services.getTypeAtLocation(node.object)) || isReadFromDocument(node.object as Rule.Node);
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
        function isSubdocument(type: Type, source: Rule.Node | undefined): boolean {
            return hasProperty(type, '_id') && isReadFromDocument(source);
        }

        return {
            'ObjectPattern > RestElement': function (node: Rule.Node) {
                const pattern = node.parent as ObjectPattern;
                const type = services.getTypeAtLocation(pattern);
                if (isDocument(type) || isSubdocument(type, getSource(pattern))) report(node);
            },
            SpreadElement(node) {
                const source = node.argument as Rule.Node;
                const type = services.getTypeAtLocation(source);
                // `ts/no-misused-spread` already reports whole documents, whose type is a class instance.
                if (!isDocument(type) && isSubdocument(type, source)) report(node);
            },
        };
    },
    meta: {
        docs: {
            description: 'Disallow rest destructuring of Mongoose documents and subdocuments, and spreading subdocuments.',
            requiresTypeChecking: true,
        } as Rule.RuleMetaData['docs'],
        messages: { copy: 'Rest or spread of a Mongoose document or subdocument copies only its internals (`$__`, `_doc`), not its fields. Call `.toObject()` on the document first and use the result.' },
        schema: [],
        type: 'problem',
    },
};
