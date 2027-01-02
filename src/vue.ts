import type { TypedFlatConfigItem } from '@antfu/eslint-config';
import {
    jsdoc,
    node,
    unicorn,
} from '@antfu/eslint-config';
import kikiutilsEslintPluginVue from '@kikiutils/eslint-plugin-vue';
import betterTailwindcss from 'eslint-plugin-better-tailwindcss';

import { createBaseRules } from './_internals/configs/base-rules';
import type { TypeAwareOptions } from './_internals/configs/type-aware';
import { createTypeAwareConfig } from './_internals/configs/type-aware';
import { typescriptConfig } from './_internals/configs/typescript';
import { kikiutilsPlugin } from './_internals/rules';

export async function createVueConfig(environment: 'bun' | 'node' = 'node', options: TypeAwareOptions = {}): Promise<TypedFlatConfigItem> {
    // antfu scopes these rule sets to JS and TS files; `<script>` blocks need them too.
    const scriptConfigs = await Promise.all([
        jsdoc(),
        node(),
        unicorn(),
    ]);

    const scriptRules: NonNullable<TypedFlatConfigItem['rules']> = {};
    for (const config of scriptConfigs.flat()) Object.assign(scriptRules, config.rules);
    const typeAwareConfig = createTypeAwareConfig(options);
    return {
        ...typeAwareConfig,
        name: 'kikiutils/vue',
        files: ['**/*.vue'],
        plugins: {
            ...typeAwareConfig.plugins,
            '@kikiutils/vue': kikiutilsEslintPluginVue,
            'better-tailwindcss': betterTailwindcss,
            'kikiutils': kikiutilsPlugin,
        },
        rules: {
            ...scriptRules,
            ...createBaseRules(environment),
            ...typescriptConfig.rules,
            ...typeAwareConfig.rules,
            '@kikiutils/vue/attributes-order': [
                'error',
                {
                    alphabetical: true,
                    alphabeticalEnhanced: true,
                },
            ],
            '@kikiutils/vue/class-hex-color-case': 'error',
            'better-tailwindcss/enforce-consistent-class-order': 'error',
            'better-tailwindcss/enforce-consistent-important-position': 'error',
            'better-tailwindcss/enforce-consistent-variable-syntax': 'error',
            'better-tailwindcss/enforce-consistent-variant-order': 'error',
            'better-tailwindcss/enforce-shorthand-classes': 'error',
            'better-tailwindcss/no-deprecated-classes': 'error',
            'better-tailwindcss/no-duplicate-classes': 'error',
            'better-tailwindcss/no-unnecessary-whitespace': 'error',
            'kikiutils/no-duplicate-template-refs': 'error',
            // Keeps antfu's Vue setting, which the spread node rules above would re-enable.
            'node/prefer-global/process': 'off',
            // vue-tsc resolves template refs and .vue imports that typescript-eslint sees as unsafe.
            'ts/no-unsafe-argument': 'off',
            'ts/no-unsafe-assignment': 'off',
            'ts/no-unsafe-call': 'off',
            'ts/no-unsafe-member-access': 'off',
            'ts/no-unsafe-return': 'off',
            // `defineProps` types an optional boolean prop as required, but its destructured default still applies.
            'ts/no-useless-default-assignment': 'off',
            'vue/attribute-hyphenation': 'error',
            'vue/attributes-order': 'off',
            'vue/block-order': [
                'error',
                {
                    order: [
                        'template',
                        'script',
                        'style',
                    ],
                },
            ],
            'vue/component-api-style': 'error',
            'vue/define-emits-declaration': 'error',
            'vue/define-props-declaration': 'error',
            'vue/enforce-style-attribute': 'error',
            'vue/html-closing-bracket-newline': 'error',
            'vue/html-closing-bracket-spacing': 'error',
            'vue/html-indent': [
                'error',
                4,
            ],
            'vue/max-attributes-per-line': [
                'error',
                {
                    multiline: 1,
                    singleline: 1,
                },
            ],
            'vue/no-dupe-keys': 'error',
            'vue/no-import-compiler-macros': 'error',
            'vue/no-lone-template': 'error',
            'vue/no-multi-spaces': 'error',
            'vue/no-multiple-objects-in-class': 'error',
            'vue/no-restricted-static-attribute': [
                'error',
                // `true` matches a missing value, the pattern an explicit empty one.
                ...([
                    true,
                    '/^$/',
                ] as const).map((value) => ({
                    key: '/^aria-/',
                    message: 'Give this attribute a non-empty value, such as `aria-hidden="true"`. Vue renders a missing value as an empty string, which ARIA treats as not set.',
                    value,
                })),
            ],
            'vue/no-root-v-if': 'error',
            'vue/no-template-target-blank': 'error',
            'vue/no-unused-emit-declarations': 'error',
            'vue/no-unused-properties': 'error',
            'vue/no-useless-mustaches': 'error',
            'vue/no-v-html': 'error',
            'vue/prefer-define-options': 'error',
            'vue/prefer-use-template-ref': 'error',
            'vue/require-explicit-emits': 'error',
            'vue/require-macro-variable-name': 'error',
            'vue/require-typed-ref': 'error',
        },
        settings: typescriptConfig.settings,
    };
}
