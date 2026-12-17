import type { TypedFlatConfigItem } from '@antfu/eslint-config';
import {
    GLOB_JS,
    GLOB_JSX,
    GLOB_TESTS,
    GLOB_TS,
    GLOB_TSX,
} from '@antfu/eslint-config';
import promise from 'eslint-plugin-promise';

import { createBaseRules } from './_internals/configs/base-rules';
import { jsdocSettings } from './_internals/configs/jsdoc';
import type { TypeAwareOptions } from './_internals/configs/type-aware';
import { createTypeAwareConfig } from './_internals/configs/type-aware';
import { typescriptConfig } from './_internals/configs/typescript';
import { kikiutilsPlugin } from './_internals/rules';

export { createBaseRules };
export type { TypeAwareOptions };

const vscodeOrderSensitiveArrayProperties = [
    'args',
    'autoAttachSmartPattern',
    'dependsOn',
    'options',
    'outFiles',
    'problemMatcher',
    'resolveSourceMapLocations',
    'runtimeArgs',
    'skipFiles',
].join('|');

const testSleepMessage = 'A fixed wait makes tests slow and flaky. Use fake timers for timer-driven code, or wait for the event or condition itself, such as with `vi.waitFor()`. To assert that something has not happened yet, await one event loop turn with `setImmediate` from `node:timers/promises`.';

export function createBaseConfigs(environment: 'bun' | 'node' = 'node', options: TypeAwareOptions = {}): TypedFlatConfigItem[] {
    return [
        {
            name: 'kikiutils/base',
            rules: {
                'e18e/ban-dependencies': [
                    'error',
                    {
                        allowed: [
                            'axios',
                            'execa',
                            'lru-cache',
                        ],
                    },
                ],
                'e18e/prefer-static-regex': 'off',
                'style/linebreak-style': [
                    'error',
                    'unix',
                ],
            },
        },
        {
            name: 'kikiutils/javascript',
            files: [
                GLOB_JS,
                GLOB_JSX,
                GLOB_TS,
                GLOB_TSX,
            ],
            plugins: {
                kikiutils: kikiutilsPlugin,
                promise,
            },
            rules: {
                ...createBaseRules(environment),
                'node/prefer-global/process': [
                    'error',
                    'always',
                ],
            },
            settings: jsdocSettings,
        },
        // Restores antfu's `.d.ts` disable, which the list above overrides; ambient CommonJS typings need `export =`.
        {
            name: 'kikiutils/dts',
            files: ['**/*.d.?([cm])ts'],
            rules: { 'no-restricted-syntax': 'off' },
        },
        {
            ...typescriptConfig,
            name: 'kikiutils/typescript',
            files: [
                GLOB_TS,
                GLOB_TSX,
            ],
        },
        {
            ...createTypeAwareConfig(options),
            name: 'kikiutils/type-aware',
            files: [
                GLOB_TS,
                GLOB_TSX,
            ],
            ignores: ['**/*.config.?([cm])ts'],
        },
        {
            name: 'kikiutils/tests',
            files: GLOB_TESTS,
            rules: {
                'kikiutils/consistent-parameter-layout': [
                    'error',
                    { compactTestCalls: true },
                ],
                'kikiutils/no-restricted-test-imports': [
                    'error',
                    {
                        paths: [
                            {
                                importNames: ['expect'],
                                message: 'Use `expect` from the test context.',
                                name: 'vitest',
                            },
                            ...[
                                'node:timers/promises',
                                'timers/promises',
                            ].map((name) => ({
                                importNames: ['setTimeout'],
                                message: testSleepMessage,
                                name,
                            })),
                        ],
                    },
                ],
                'kikiutils/no-restricted-test-syntax': [
                    'error',
                    {
                        message: testSleepMessage,
                        selector: [
                            'NewExpression[callee.name="Promise"] > :function > CallExpression.body[callee.name="setTimeout"]',
                            'NewExpression[callee.name="Promise"] > :function > BlockStatement > ExpressionStatement > CallExpression[callee.name="setTimeout"]',
                            'CallExpression[callee.object.name="Bun"][callee.property.name=/^sleep(Sync)?$/]',
                        ].join(', '),
                    },
                    {
                        message: 'An empty `vi.fn()` is typed `(...args: any[]) => any`; pass a type parameter or an implementation.',
                        selector: 'CallExpression[callee.object.name="vi"][callee.property.name="fn"][arguments.length=0]:not([typeArguments])',
                    },
                    {
                        message: 'Under `--pool=threads`, changing `TZ` inside a worker does not switch the local time zone `Date` uses. Set `TZ` before starting Vitest.',
                        selector: 'CallExpression[callee.object.name="vi"][callee.property.name="stubEnv"][arguments.0.value="TZ"]',
                    },
                    {
                        message: '`expectTypeOf()` still runs this call at runtime but never awaits its Promise. Store the Promise in a variable and pass it to both `expectTypeOf()` and `await`.',
                        selector: 'MemberExpression[property.name="resolves"][object.callee.name="expectTypeOf"][object.arguments.0.type=/^(?:Call|New)Expression$/]',
                    },
                ],
                'test/consistent-each-for': [
                    'error',
                    {
                        it: 'for',
                        test: 'for',
                    },
                ],
                // Type tests assert with `expectTypeOf()`, and shared checks are `expect*` helpers.
                'test/expect-expect': [
                    'error',
                    {
                        assertFunctionNames: [
                            'assert*',
                            'expect*',
                        ],
                    },
                ],
                'test/no-commented-out-tests': 'error',
                'test/no-conditional-expect': 'error',
                'test/no-disabled-tests': 'error',
                'test/no-standalone-expect': 'error',
                'test/prefer-each': 'error',
                'test/prefer-hooks-on-top': 'error',
                'test/prefer-lowercase-title': [
                    'error',
                    {
                        ignoreTopLevelDescribe: true,
                        lowercaseFirstCharacterOnly: true,
                    },
                ],
                'test/prefer-to-be': 'error',
                'test/prefer-vi-mocked': 'error',
                'test/require-to-throw-message': 'error',
                'test/valid-describe-callback': 'error',
                'test/valid-expect': 'error',
                'test/valid-expect-in-promise': 'error',
                'test/valid-title': 'error',
                // Mocks and partial fixtures often need `any`.
                'ts/no-explicit-any': 'off',
            },
        },
        {
            name: 'kikiutils/vscode',
            files: ['**/.vscode/*.json'],
            rules: {
                'jsonc/sort-array-values': [
                    'error',
                    {
                        order: {
                            natural: true,
                            type: 'asc',
                        },
                        // Preserve ordered fields and any argument or option arrays nested inside them.
                        pathPattern: String.raw`^(?!.*(?:^|\.|\[")(?:${vscodeOrderSensitiveArrayProperties})(?:$|\.|\[|"\])).*`,
                    },
                ],
                'jsonc/sort-keys': [
                    'error',
                    'asc',
                    {
                        caseSensitive: true,
                        natural: true,
                    },
                ],
            },
        },
        {
            name: 'kikiutils/ignores/markdown-code-blocks',
            ignores: ['**/*.md/**'],
        },
        // Serena's project files (`project.yml`, memories) are tool-generated and may be tracked.
        {
            name: 'kikiutils/ignores/serena',
            ignores: ['**/.serena/**'],
        },
    ];
}
