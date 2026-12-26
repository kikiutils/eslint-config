import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { TypedFlatConfigItem } from '@antfu/eslint-config';
import {
    GLOB_SRC,
    GLOB_TESTS,
    GLOB_VUE,
} from '@antfu/eslint-config';
import type { PackageJson } from 'type-fest';
import ts from 'typescript';

import { kikiutilsPlugin } from './_internals/rules';

const nuxtServerHelpers = [
    'clearSession',
    'createError',
    'defineEventHandler',
    'defineHandler',
    'deleteCookie',
    'getCookie',
    'getQuery',
    'getRequestHeader',
    'getRequestHeaders',
    'getRequestHost',
    'getRequestIP',
    'getRequestProtocol',
    'getRequestURL',
    'getRouteRules',
    'getRouterParam',
    'getRouterParams',
    'getSession',
    'getValidatedQuery',
    'handleCors',
    'parseCookies',
    'readBody',
    'readValidatedBody',
    'sendRedirect',
    'setCookie',
    'setResponseStatus',
    'updateSession',
    'useAppConfig',
    'useRuntimeConfig',
    'useSession',
];

export function createNuxtConfigs({ ssr = !isSsrDisabled() }: { ssr?: boolean } = {}): TypedFlatConfigItem[] {
    const nuxtRestrictedSyntax = [
        {
            message: 'Do not redirect with a top-level `await navigateTo()` in setup: under KeepAlive it interrupts a pending Suspense and leaves the page stuck. Use `definePageMeta({ redirect })` or a route middleware.',
            selector: 'Program > ExpressionStatement > AwaitExpression > CallExpression[callee.name="navigateTo"]',
        },
        {
            message: '`crypto.randomUUID()` is undefined on plain `http://` pages other than localhost, such as a site opened by LAN IP, so the call throws. If the value must be a UUID, use `v4()` from `uuid`; otherwise use `nanoid()` from `nanoid`. Check what the receiver accepts first: a backend may reject anything but a UUID. In server-only code, import `randomUUID` from `node:crypto`.',
            selector: 'CallExpression[callee.property.name="randomUUID"]:matches([callee.object.name="crypto"], [callee.object.property.name="crypto"])',
        },
        ...hasSeoUtils()
            ? [
                {
                    message: 'nuxt-seo-utils infers og:title and og:description from `title` and `description`, X falls back to them for its title and description, and the seo layer sets `twitter:card`. Setting these keys stops the inference; set `title` and `description` instead.',
                    selector: 'CallExpression[callee.name=/^use(Server)?SeoMeta$/] > ObjectExpression > Property[key.name=/^(ogDescription|ogTitle|twitterCard|twitterDescription|twitterTitle)$/]',
                },
            ]
            : [],
    ];

    const ssrConfigs: TypedFlatConfigItem[] = ssr
        ? [
            {
                name: 'kikiutils/nuxt/app',
                files: ['**/app/**/*.?([cm])[jt]s'],
                ignores: [
                    ...GLOB_TESTS,
                    // Nuxt registers `.client` plugins only in the browser; other `.client` modules still load wherever they are imported.
                    '**/plugins/**/*.client.?([cm])[jt]s',
                ],
                rules: {
                    'kikiutils/no-restricted-nuxt-app-syntax': [
                        'error',
                        {
                            message: 'Module-level state in `app/` is shared by every SSR request and leaks between users. Use `useState()` for state the server writes or the client reuses after hydration, or create it inside a composable.',
                            selector: [
                                'CallExpression.init',
                                ':matches(TSAsExpression, TSSatisfiesExpression) > CallExpression.expression',
                            ].map((target) => `:matches(Program, Program > ExportNamedDeclaration) > VariableDeclaration > VariableDeclarator > ${target}[callee.name=/^(computed|reactive|ref|shallowReactive|shallowRef)$/]`).join(', '),
                        },
                    ],
                },
            },
        ]
        : [];

    return [
        {
            name: 'kikiutils/nuxt',
            files: [
                GLOB_SRC,
                GLOB_VUE,
            ],
            plugins: { kikiutils: kikiutilsPlugin },
            rules: {
                'kikiutils/no-composable-in-head-getter': 'error',
                'kikiutils/no-restricted-nuxt-syntax': [
                    'error',
                    ...nuxtRestrictedSyntax,
                ],
            },
        },
        {
            name: 'kikiutils/nuxt/components',
            files: [
                GLOB_VUE,
                '**/composables/**/*.?([cm])[jt]s',
            ],
            ignores: GLOB_TESTS,
            rules: {
                'kikiutils/no-restricted-nuxt-component-syntax': [
                    'error',
                    {
                        message: 'Use `useEventListener()` from VueUse; it removes the listener when the component or effect scope is disposed and re-binds when a target ref changes.',
                        selector: 'CallExpression[callee.property.name="addEventListener"]',
                    },
                ],
            },
        },
        {
            name: 'kikiutils/nuxt/composables',
            files: ['**/composables/**/*.?([cm])[jt]s'],
            ignores: GLOB_TESTS,
            rules: { 'kikiutils/no-reactive-composable-return': 'error' },
        },
        ...ssrConfigs,
        {
            name: 'kikiutils/nuxt/pages',
            files: ['**/pages/**/*.{ts,vue}'],
            rules: {
                'kikiutils/no-restricted-nuxt-page-syntax': [
                    'error',
                    {
                        message: '`<html lang>` follows the current locale through the i18n layer, or `app.head` in `nuxt.config.ts` without i18n; setting it in a page overrides it.',
                        selector: 'CallExpression[callee.name=/^use(Server)?Head(Safe)?$/] Property[key.name="htmlAttrs"] > ObjectExpression > Property[key.name="lang"]',
                    },
                ],
            },
        },
        {
            name: 'kikiutils/nuxt/server-routes',
            files: ['**/server/{api,routes}/**/*.?([cm])[jt]s'],
            ignores: GLOB_TESTS,
            rules: { 'kikiutils/nitro-route-method-suffix': 'error' },
        },
        {
            name: 'kikiutils/nuxt/server',
            files: ['**/server/**/*.?([cm])[jt]s'],
            rules: {
                'kikiutils/no-restricted-nuxt-server-imports': [
                    'error',
                    {
                        paths: [
                            '#imports',
                            'h3',
                            'nitropack/runtime',
                        ].flatMap((name) => [
                            {
                                importNames: nuxtServerHelpers,
                                message: 'Import this helper from `nuxt/server`, which runs on Nuxt 4.6 and Nuxt 5; the h3 and Nitro versions expect a different event. Keep h3 or `nitropack/runtime` only for helpers `nuxt/server` does not provide.',
                                name,
                            },
                            {
                                importNames: ['eventHandler'],
                                message: 'Use `defineEventHandler` from `nuxt/server`, which does not export this h3 alias.',
                                name,
                            },
                        ]),
                    },
                ],
            },
        },
    ];
}

function hasSeoUtils(): boolean {
    try {
        const { dependencies, devDependencies } = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8')) as PackageJson;
        return [
            '@nuxtjs/seo',
            'nuxt-seo-utils',
        ].some((name) => dependencies?.[name] !== undefined || devDependencies?.[name] !== undefined);
    } catch {
        return false;
    }
}

// Importing the project's Nuxt config would execute application code during ESLint startup.
function isSsrDisabled(): boolean {
    for (const extension of [
        'js',
        'mjs',
        'mts',
        'ts',
    ]) {
        const path = join(process.cwd(), `nuxt.config.${extension}`);
        let text: string;
        try {
            text = readFileSync(path, 'utf8');
        } catch {
            continue;
        }

        const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest);
        const exported = source.statements.find((statement) => ts.isExportAssignment(statement))?.expression;
        const config = exported && ts.isCallExpression(exported) ? exported.arguments[0] : exported;
        return !!config
          && ts.isObjectLiteralExpression(config)
          && config.properties.some((property) => ts.isPropertyAssignment(property)
            && ts.isIdentifier(property.name)
            && property.name.text === 'ssr'
            && property.initializer.kind === ts.SyntaxKind.FalseKeyword);
    }

    return false;
}
