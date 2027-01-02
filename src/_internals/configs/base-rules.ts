import type { Rules } from '@antfu/eslint-config';

const basePerfectionistSortOptions = {
    ignoreCase: false,
    type: 'natural',
} as const;

export function createBaseRules(environment: 'bun' | 'node' = 'node'): Rules {
    return {
        'antfu/consistent-list-newline': [
            'error',
            {
                ArrayExpression: false,
                ArrayPattern: false,
            },
        ],
        'antfu/curly': 'off',
        'antfu/if-newline': 'off',
        'antfu/no-top-level-await': 'off',
        'antfu/reasonable-newline': 'off',
        'arrow-body-style': [
            'error',
            'as-needed',
        ],
        'curly': [
            'error',
            'multi-line',
        ],
        'eslint-comments/require-description': [
            'error',
            { ignore: ['eslint-enable'] },
        ],
        'for-direction': 'error',
        'jsdoc/check-param-names': [
            'error',
            { disableMissingParamChecks: true },
        ],
        'jsdoc/check-tag-names': 'error',
        'jsdoc/multiline-blocks': 'error',
        'jsdoc/no-blank-blocks': [
            'error',
            { enableFixer: true },
        ],
        'jsdoc/require-asterisk-prefix': 'error',
        'jsdoc/require-hyphen-before-param-description': [
            'error',
            'always',
            { tags: { typeParam: 'always' } },
        ],
        'kikiutils/comment-indent': 'error',
        'kikiutils/compact-iteration-layout': 'error',
        'kikiutils/consistent-condition-layout': 'error',
        'kikiutils/consistent-parameter-layout': 'error',
        'kikiutils/no-empty-import': 'error',
        'kikiutils/no-silent-catch': 'error',
        'kikiutils/prefer-enhanced-date': 'error',
        'kikiutils/statement-padding': 'error',
        'max-classes-per-file': [
            'error',
            1,
        ],
        'no-constant-binary-expression': 'error',
        'no-constant-condition': 'error',
        'no-constructor-return': 'error',
        'no-dupe-else-if': 'error',
        // An ignored error needs at least a comment in the block saying why.
        'no-empty': [
            'error',
            { allowEmptyCatch: false },
        ],
        'no-empty-static-block': 'error',
        'no-promise-executor-return': [
            'error',
            { allowVoid: true },
        ],
        'no-restricted-imports': [
            'error',
            {
                paths: [
                    {
                        importNames: ['MergeExclusive'],
                        message: 'Use `ExclusifyUnion<A | B>`, which also takes more than two members.',
                        name: 'type-fest',
                    },
                ],
                patterns: [
                    {
                        message: '`_internals` modules are private to their own directory; import the public module instead.',
                        regex: String.raw`^[^.].*/_internals(/|$)`,
                    },
                ],
            },
        ],
        // Repeats antfu's entries because a later config replaces the whole option list.
        'no-restricted-syntax': [
            'error',
            'TSEnumDeclaration[const=true]',
            'TSExportAssignment',
            {
                message: 'Use `axios.isAxiosError(error)`; `instanceof` fails when the error comes from another copy of axios.',
                selector: 'BinaryExpression[operator="instanceof"][right.name="AxiosError"]',
            },
            {
                message: '`structuredClone()` drops prototypes, turning class instances such as `ObjectId` into plain objects, and throws on Vue reactive proxies. Use `cloneDeep()` from es-toolkit, or spread only the level you change.',
                selector: 'CallExpression[callee.name="structuredClone"]',
            },
            {
                message: '`navigator.clipboard` is undefined outside secure contexts, and its writes may reject on denied permission or missing user activation. Use `copyTextToClipboard()` / `copyBlobToClipboard()` from `@kikiutils/shared/clipboard`, which catch failures and return whether the copy succeeded.',
                selector: 'CallExpression[callee.property.name=/^write(?:Text)?$/][callee.object.property.name="clipboard"]:matches([callee.object.object.name="navigator"], [callee.object.object.property.name="navigator"])',
            },
            {
                message: '`copy()` from `useClipboard()` resolves, and may even set `copied` to `true`, when nothing was copied. Use `await copyTextToClipboard(text)` from `@kikiutils/shared/clipboard` and show success only when it returns `true`. For temporary feedback, declare `const copied = refAutoReset(false, 1500)` from VueUse, keeping any `copiedDuring` as the duration, and set `copied.value` to that result.',
                // The `read` option is for reading the clipboard, which the shared helpers do not cover.
                selector: 'CallExpression[callee.name="useClipboard"]:not(:has(Property[key.name="read"]))',
            },
            {
                message: 'A `Response` body can be sent only once, so a module-level instance throws `ERR_BODY_ALREADY_USED` when returned again. Use a factory that creates a new `Response` per call.',
                selector: ':matches(Program, Program > ExportNamedDeclaration) > VariableDeclaration > VariableDeclarator > :matches(NewExpression[callee.name="Response"], CallExpression[callee.object.name="Response"][callee.property.name="json"])',
            },
        ],
        'no-unassigned-vars': 'error',
        'no-unsafe-optional-chaining': 'error',
        'no-useless-assignment': 'error',
        'perfectionist/sort-array-includes': [
            'error',
            basePerfectionistSortOptions,
        ],
        'perfectionist/sort-heritage-clauses': [
            'error',
            basePerfectionistSortOptions,
        ],
        'perfectionist/sort-imports': [
            'error',
            {
                environment,
                groups: [
                    'side-effect',
                    'side-effect-style',
                    'style',
                    [
                        'value-builtin',
                        'type-builtin',
                    ],
                    [
                        'value-external',
                        'type-external',
                    ],
                    [
                        'value-internal',
                        'type-internal',
                    ],
                    [
                        'value-parent',
                        'type-parent',
                    ],
                    [
                        'value-sibling',
                        'type-sibling',
                    ],
                    [
                        'value-index',
                        'type-index',
                    ],
                    'unknown',
                ],
                ignoreCase: false,
                internalPattern: [
                    '^#.*',
                    '^@/.*',
                    '^~/.*',
                ],
                type: 'natural',
            },
        ],
        'perfectionist/sort-interfaces': [
            'error',
            basePerfectionistSortOptions,
        ],
        'perfectionist/sort-intersection-types': [
            'error',
            basePerfectionistSortOptions,
        ],
        'perfectionist/sort-modules': [
            'error',
            {
                ...basePerfectionistSortOptions,
                groups: [
                    'declare-type',
                    [
                        'export-type',
                        'type',
                    ],
                    'declare-interface',
                    [
                        'export-interface',
                        'interface',
                    ],
                    'declare-enum',
                    [
                        'enum',
                        'export-enum',
                    ],
                    'declare-class',
                    [
                        'class',
                        'export-class',
                    ],
                    'declare-function',
                    [
                        'export-function',
                        'function',
                    ],
                ],
            },
        ],
        'perfectionist/sort-object-types': [
            'error',
            basePerfectionistSortOptions,
        ],
        'perfectionist/sort-switch-case': [
            'error',
            basePerfectionistSortOptions,
        ],
        'perfectionist/sort-union-types': [
            'error',
            basePerfectionistSortOptions,
        ],
        // Its fix reorders initializers, which changes evaluation order when they have side effects.
        'perfectionist/sort-variable-declarations': 'off',
        'preserve-caught-error': 'error',
        'require-await': 'off',
        'require-yield': 'error',
        // eslint-disable-next-line ts/no-deprecated -- `style/list-style` cannot expand `[{` or collapse a wrapped single item: https://github.com/eslint-stylistic/eslint-stylistic/issues/1268 https://github.com/eslint-stylistic/eslint-stylistic/issues/1269
        'style/array-bracket-newline': [
            'error',
            { multiline: true },
        ],
        // eslint-disable-next-line ts/no-deprecated -- `style/list-style` cannot collapse a wrapped two-item pattern: https://github.com/eslint-stylistic/eslint-stylistic/issues/1268
        'style/array-element-newline': [
            'error',
            {
                ArrayExpression: {
                    consistent: true,
                    minItems: 2,
                },
                ArrayPattern: { minItems: 3 },
            },
        ],
        'style/arrow-parens': [
            'error',
            'always',
        ],
        'style/brace-style': [
            'error',
            '1tbs',
            { allowSingleLine: false },
        ],
        'style/function-call-spacing': [
            'error',
            'never',
        ],
        'style/indent': [
            'error',
            4,
        ],
        // Each limit is one below the matching minimum in the `*-newline` rules; otherwise the fixes undo each other.
        'style/list-style': [
            'error',
            {
                overrides: {
                    ArrayExpression: { singleLine: { maxItems: 1 } },
                    ArrayPattern: { singleLine: { maxItems: 2 } },
                    ExportNamedDeclaration: { singleLine: { maxItems: 1 } },
                    ImportDeclaration: { singleLine: { maxItems: 1 } },
                    ObjectExpression: { singleLine: { maxItems: 1 } },
                    ObjectPattern: { singleLine: { maxItems: 2 } },
                },
            },
        ],
        'style/member-delimiter-style': [
            'error',
            {
                multiline: {
                    delimiter: 'semi',
                    requireLast: true,
                },
            },
        ],
        'style/no-extra-parens': [
            'error',
            'all',
            { nestedBinaryExpressions: false },
        ],
        'style/no-extra-semi': 'error',
        // eslint-disable-next-line ts/no-deprecated -- `style/list-style` cannot expand `{ key: {` or collapse a wrapped single property: https://github.com/eslint-stylistic/eslint-stylistic/issues/1268 https://github.com/eslint-stylistic/eslint-stylistic/issues/1272
        'style/object-curly-newline': [
            'error',
            {
                ExportDeclaration: {
                    minProperties: 2,
                    multiline: true,
                },
                ImportDeclaration: {
                    minProperties: 2,
                    multiline: true,
                },
                ObjectExpression: {
                    minProperties: 2,
                    multiline: true,
                },
                ObjectPattern: {
                    minProperties: 3,
                    multiline: true,
                },
            },
        ],
        'style/operator-linebreak': [
            'error',
            'before',
            { overrides: { '=': 'after' } },
        ],
        'style/padding-line-between-statements': [
            'error',
            {
                blankLine: 'always',
                next: [
                    'class',
                    'enum',
                    'function',
                ],
                prev: '*',
            },
        ],
        'style/semi': [
            'error',
            'always',
        ],
        'unicorn/no-array-fill-with-reference-type': 'error',
        'unicorn/no-async-iterator-callback': 'error',
        'unicorn/no-await-in-promise-methods': 'error',
        'unicorn/no-invalid-remove-event-listener': 'error',
        'unicorn/no-invalid-response-options': 'error',
        'unicorn/no-loop-iterable-mutation': 'error',
        'unicorn/no-multiple-promise-resolver-calls': 'error',
        'unicorn/no-single-promise-in-promise-methods': 'error',
        'unicorn/no-unsafe-buffer-conversion': 'error',
        'unicorn/no-unsafe-json-serialization': 'error',
        'unicorn/no-unused-iterator-helper': 'error',
        'unicorn/no-useless-promise-resolve-reject': 'error',
        'unicorn/prefer-array-find': 'error',
        'unicorn/prefer-array-some': 'error',
        'unicorn/prefer-at': 'error',
        'unicorn/prefer-string-replace-all': 'error',
    };
}
