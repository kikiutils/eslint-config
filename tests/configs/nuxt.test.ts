import { fileURLToPath } from 'node:url';

import type { TypedFlatConfigItem } from '@antfu/eslint-config';
import { antfu } from '@antfu/eslint-config';
import {
    beforeAll,
    describe,
    it,
    vi,
} from 'vitest';

import { createBaseConfigs } from '../../src/base';
import { createNuxtConfigs } from '../../src/nuxt';
import { createVueConfig } from '../../src/vue';
import {
    createSyntaxConfigs,
    filterRules,
} from '../utils/configs';
import { verifyRuleIds } from '../utils/lint';

describe('nuxt configs', () => {
    let configs: TypedFlatConfigItem[];

    beforeAll(async () => {
        configs = createSyntaxConfigs(
            await antfu(
                {
                    typescript: true,
                    vue: true,
                },
                createBaseConfigs(),
                createVueConfig(),
                ...createNuxtConfigs(),
            ),
            (id) => id === 'kikiutils/no-composable-in-head-getter'
              || id.startsWith('kikiutils/no-restricted-')
              || id === 'kikiutils/nitro-route-method-suffix'
              || id === 'no-restricted-imports'
              || id === 'no-restricted-syntax',
        );
    });

    it.for([
        [
            'await navigateTo(\'/login\');',
            'kikiutils/no-restricted-nuxt-syntax',
        ],
        [
            'useSeoMeta({ title: () => useI18n().t(\'title\') });',
            'kikiutils/no-composable-in-head-getter',
        ],
        [
            'if (error instanceof AxiosError) handle();',
            'no-restricted-syntax',
        ],
        [
            'window.addEventListener(\'scroll\', update);',
            'kikiutils/no-restricted-nuxt-component-syntax',
        ],
    ] as const)('should report %s in a Vue setup block', ([code, expected], { expect }) => {
        const input = `<script setup lang="ts">\n${code}\n</script>\n`;
        expect(verifyRuleIds(input, configs, 'fixture.vue')).toEqual([expected]);
    });

    it.for([
        [
            'app/composables/use-scroll.ts',
            ['kikiutils/no-restricted-nuxt-component-syntax'],
        ],
        [
            'app/plugins/scroll.client.ts',
            [],
        ],
        [
            'app/composables/use-scroll.test.ts',
            [],
        ],
    ] as const)('should forbid direct event listeners only in composables: %s', ([filename, expected], { expect }) => {
        expect(verifyRuleIds('window.addEventListener(\'scroll\', update);', configs, filename)).toEqual(expected);
    });

    it('should allow navigateTo outside the setup top level', ({ expect }) => {
        const input = '<script setup lang="ts">\nasync function logout() {\n    await navigateTo(\'/login\');\n}\n</script>\n';
        expect(verifyRuleIds(input, configs, 'fixture.vue')).toEqual([]);
    });

    it.for([
        [
            'useHead({ htmlAttrs: { lang: \'en\' } });',
            ['kikiutils/no-restricted-nuxt-page-syntax'],
        ],
        [
            'await navigateTo(\'/login\');',
            ['kikiutils/no-restricted-nuxt-syntax'],
        ],
        [
            'useHead({ htmlAttrs: { class: \'dark\' } });',
            [],
        ],
    ] as const)('should keep every restriction and forbid html lang in pages: %s', ([code, expected], { expect }) => {
        const input = `<script setup lang="ts">\n${code}\n</script>\n`;
        expect(verifyRuleIds(input, configs, 'app/pages/index.vue')).toEqual(expected);
    });

    it('should allow html lang outside pages', ({ expect }) => {
        const input = 'useHead({ htmlAttrs: { lang: () => locale.value } });';
        const filename = 'layers/i18n/app/plugins/locale-head.ts';
        expect(verifyRuleIds(input, configs, filename)).toEqual([]);
    });

    it('should allow handwritten Open Graph meta without the SEO modules', ({ expect }) => {
        const input = 'useSeoMeta({ ogTitle: \'Title\', title: \'Title\' });';
        expect(verifyRuleIds(input, configs, 'fixture.ts')).toEqual([]);
    });

    it.for([
        [
            'import { defineEventHandler, getQuery } from \'h3\';',
            [
                'kikiutils/no-restricted-nuxt-server-imports',
                'kikiutils/no-restricted-nuxt-server-imports',
            ],
        ],
        [
            'import { useRuntimeConfig } from \'nitropack/runtime\';',
            ['kikiutils/no-restricted-nuxt-server-imports'],
        ],
        [
            'import { x } from \'pkg/_internals/x\';',
            ['no-restricted-imports'],
        ],
        [
            'import { readMultipartFormData } from \'h3\';',
            [],
        ],
        [
            'import { defineEventHandler, getQuery } from \'nuxt/server\';',
            [],
        ],
    ] as const)('should require nuxt/server for the helpers it provides in server code: %s', ([code, expected], { expect }) => {
        const input = `${code}\nexport default 1;\n`;
        expect(verifyRuleIds(input, configs, 'server/api/items.get.ts')).toEqual(expected);
    });

    it.for([
        [
            'server/api/__sitemap__/live/rooms.ts',
            ['kikiutils/nitro-route-method-suffix'],
        ],
        [
            'layers/auth/server/routes/oauth/callback.ts',
            ['kikiutils/nitro-route-method-suffix'],
        ],
        [
            'server/api/__sitemap__/live/rooms.get.ts',
            [],
        ],
        [
            'layers/auth/server/routes/oauth/callback.post.ts',
            [],
        ],
        [
            'server/utils/format.ts',
            [],
        ],
        [
            'server/api/items.test.ts',
            [],
        ],
    ] as const)('should require an HTTP method suffix on Nitro route files: %s', ([filename, expected], { expect }) => {
        expect(verifyRuleIds('export default 1;\n', configs, filename)).toEqual(expected);
    });

    it('should keep both the server and test import restrictions in server test files', ({ expect }) => {
        const input = 'import { getQuery } from \'h3\';\nimport { expect } from \'vitest\';\nexpect(getQuery);\n';
        expect(verifyRuleIds(input, configs, 'server/utils/items.test.ts')).toEqual([
            'kikiutils/no-restricted-nuxt-server-imports',
            'kikiutils/no-restricted-test-imports',
        ]);
    });
});

describe('nuxt configs with the SEO modules', () => {
    let configs: TypedFlatConfigItem[];

    function createConfigsIn(fixture: string) {
        const cwd = vi.spyOn(process, 'cwd').mockReturnValue(fileURLToPath(new URL(`../fixtures/${fixture}`, import.meta.url)));
        try {
            return filterRules(createNuxtConfigs(), (id) => id === 'kikiutils/no-restricted-nuxt-syntax');
        } finally {
            cwd.mockRestore();
        }
    }

    beforeAll(() => {
        configs = createConfigsIn('nuxt-seo');
    });

    it.for([
        'useSeoMeta({ ogTitle: \'Title\' });',
        'useServerSeoMeta({ twitterCard: \'summary\' });',
    ])('should report inferred meta written by hand: %s', (input, { expect }) => {
        expect(verifyRuleIds(input, configs, 'fixture.js')).toEqual(['kikiutils/no-restricted-nuxt-syntax']);
    });

    it('should allow the title, description, and image', ({ expect }) => {
        const input = 'useSeoMeta({ description: \'Description\', ogImage: \'/og.png\', title: \'Title\' });';
        expect(verifyRuleIds(input, configs, 'fixture.js')).toEqual([]);
    });

    it('should skip the SEO restrictions without a readable package.json', ({ expect }) => {
        const input = 'useSeoMeta({ ogTitle: \'Title\' });';
        expect(verifyRuleIds(input, createConfigsIn('type-aware'), 'fixture.js')).toEqual([]);
    });
});
