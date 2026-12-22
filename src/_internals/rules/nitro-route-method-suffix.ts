import { basename } from 'node:path';

import type { Rule } from 'eslint';

// Nitro reads an optional environment suffix after the method, as in `seed.post.dev.ts`.
const environmentSuffixPattern = /\.(?:dev|prerender|prod)$/;
const methodSuffixPattern = /\.(?:connect|delete|get|head|options|patch|post|put|trace)$/;

export const nitroRouteMethodSuffix: Rule.RuleModule = {
    create(context) {
        return {
            Program(node) {
                const routeName = basename(context.filename).replace(/\.[cm]?[jt]s$/, '');
                const environment = environmentSuffixPattern.exec(routeName)?.[0] ?? '';
                const name = routeName.slice(0, routeName.length - environment.length);
                if (methodSuffixPattern.test(name)) return;
                context.report({
                    data: {
                        environment,
                        name,
                    },
                    loc: node.loc.start,
                    messageId: 'missing',
                });
            },
        };
    },
    meta: {
        docs: { description: 'Require an HTTP method suffix on Nitro route file names.' },
        messages: { missing: 'Name this route `{{ name }}.get{{ environment }}.ts`, `{{ name }}.post{{ environment }}.ts`, or another method suffix; without one, the route accepts every HTTP method.' },
        schema: [],
        type: 'problem',
    },
};
