import type { Rule } from 'eslint';
import type { Expression } from 'typescript';

import { isMemberNamed } from './utils';
import type { ParserServices } from './utils';

type ObjectExpression = Extract<Rule.Node, { type: 'ObjectExpression' }>;

export const noMongooseLean: Rule.RuleModule = {
    create(context) {
        const services = context.sourceCode.parserServices as ParserServices;
        const checker = services.program.getTypeChecker();
        const isQuery = (node: unknown) => !!checker.getNonNullableType(checker.getTypeAtLocation(services.esTreeNodeToTSNodeMap.get(node))).getProperty('mongooseOptions');
        const report = (node: Rule.Node) => context.report({
            messageId: 'lean',
            node,
        });

        return {
            CallExpression(node) {
                const { callee } = node;
                if (isMemberNamed(callee, 'lean') && isQuery(callee.object)) report(callee.property as Rule.Node);
            },
            'ObjectExpression > Property[key.name="lean"][value.value!=false]': function (node: Rule.Node) {
                const options = node.parent as ObjectExpression;
                const call = options.parent;
                // `paginate()` infers its options type from the literal itself, so that type has no `populate`. On a model, a filter comes before the options.
                const isPaginateOptions = call.type === 'CallExpression'
                  && isMemberNamed(call.callee, 'paginate')
                  && call.arguments[isQuery(call.callee.object) ? 0 : 1] === options;

                const type = checker.getContextualType(services.esTreeNodeToTSNodeMap.get(options) as Expression);
                // Every Mongoose query options type with `lean` also has `populate`.
                if (isPaginateOptions || (type && checker.getNonNullableType(type).getProperty('populate'))) report(node);
            },
        };
    },
    meta: {
        docs: {
            description: 'Disallow lean Mongoose queries.',
            requiresTypeChecking: true,
        } as Rule.RuleMetaData['docs'],
        messages: { lean: 'A lean result skips `toJSON` and schema defaults, so returning it can expose private paths. Query documents instead, and call `.toObject()` only where a plain object is needed, such as for rest or spread.' },
        schema: [],
        type: 'problem',
    },
};
