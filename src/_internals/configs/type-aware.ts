import type { TypedFlatConfigItem } from '@antfu/eslint-config';
import typefest from 'eslint-plugin-typefest';

export function createTypeAwareConfig(): TypedFlatConfigItem {
    return {
        languageOptions: {
            parserOptions: {
                projectService: true,
                tsconfigRootDir: process.cwd(),
            },
        },
        plugins: { typefest },
        rules: {
            // Core rules turned off here are replaced by their typed `ts/` versions, which report more accurately.
            'dot-notation': 'off',
            'kikiutils/no-reactive-destructure': 'error',
            'kikiutils/no-thenable-zod-refinement': 'error',
            'kikiutils/promise-function-async': 'error',
            'no-implied-eval': 'off',
            'no-throw-literal': 'off',
            'prefer-promise-reject-errors': 'off',
            'ts/await-thenable': 'error',
            'ts/consistent-type-exports': 'error',
            'ts/dot-notation': [
                'error',
                { allowKeywords: true },
            ],
            'ts/no-array-delete': 'error',
            'ts/no-base-to-string': 'error',
            'ts/no-deprecated': 'error',
            'ts/no-duplicate-type-constituents': 'error',
            'ts/no-floating-promises': [
                'error',
                {
                    allowForKnownSafePromises: [
                        {
                            from: 'package',
                            name: 'SafePromise',
                            package: '@kikiutils/shared',
                        },
                    ],
                },
            ],
            'ts/no-for-in-array': 'error',
            'ts/no-implied-eval': 'error',
            'ts/no-meaningless-void-operator': 'error',
            'ts/no-misused-promises': 'error',
            'ts/no-misused-spread': 'error',
            'ts/no-redundant-type-constituents': 'error',
            'ts/no-unnecessary-boolean-literal-compare': 'error',
            'ts/no-unnecessary-template-expression': 'error',
            'ts/no-unnecessary-type-arguments': 'error',
            'ts/no-unnecessary-type-assertion': 'error',
            'ts/no-unnecessary-type-conversion': 'error',
            'ts/no-unsafe-argument': 'error',
            'ts/no-unsafe-assignment': 'error',
            'ts/no-unsafe-call': 'error',
            'ts/no-unsafe-member-access': 'error',
            'ts/no-unsafe-return': 'error',
            'ts/no-useless-default-assignment': 'error',
            'ts/only-throw-error': 'error',
            // Matches only-throw-error, which allows `any` and `unknown` by default.
            'ts/prefer-promise-reject-errors': [
                'error',
                {
                    allowThrowingAny: true,
                    allowThrowingUnknown: true,
                },
            ],
            'ts/promise-function-async': 'off',
            'ts/require-await': 'off',
            'ts/restrict-plus-operands': 'error',
            // Exhaustive-switch fallbacks interpolate the `never` value into their error message.
            'ts/restrict-template-expressions': [
                'error',
                { allowNever: true },
            ],
            'ts/return-await': [
                'error',
                'always',
            ],
            'ts/switch-exhaustiveness-check': [
                'error',
                { considerDefaultExhaustiveForUnions: true },
            ],
            'ts/use-unknown-in-catch-callback-variable': 'error',
            'typefest/prefer-ts-extras-is-present-filter': 'error',
            'typefest/prefer-ts-extras-object-entries': 'error',
            'typefest/prefer-ts-extras-object-has-own': 'error',
            'typefest/prefer-ts-extras-object-keys': 'error',
            'typefest/prefer-ts-extras-object-values': 'error',
            'typefest/prefer-type-fest-array-values': 'error',
            'typefest/prefer-type-fest-arrayable': 'error',
            'typefest/prefer-type-fest-unknown-record': 'error',
            'typefest/prefer-type-fest-value-of': 'error',
        },
    };
}
