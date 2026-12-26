import {
    mkdtempDisposableSync,
    writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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
} from '../_helpers/configs';
import {
    fixTwice,
    verifyRuleIds,
} from '../_helpers/lint';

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
                ...createNuxtConfigs({ ssr: true }),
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
            ['kikiutils/no-restricted-nuxt-syntax'],
        ],
        [
            'useSeoMeta({ title: () => useI18n().t(\'title\') });',
            ['kikiutils/no-composable-in-head-getter'],
        ],
        [
            'if (error instanceof AxiosError) handle();',
            ['no-restricted-syntax'],
        ],
        [
            'window.addEventListener(\'scroll\', update);',
            ['kikiutils/no-restricted-nuxt-component-syntax'],
        ],
        [
            'async function logout() { await navigateTo(\'/login\'); }',
            [],
        ],
        [
            'const requestKey = crypto.randomUUID();',
            ['kikiutils/no-restricted-nuxt-syntax'],
        ],
        [
            'const callbackId = globalThis.crypto?.randomUUID?.() ?? String(Date.now());',
            ['kikiutils/no-restricted-nuxt-syntax'],
        ],
        [
            'const bytes = crypto.getRandomValues(new Uint8Array(16));',
            [],
        ],
    ] as const)('should apply setup restrictions to %s', ([code, expected], { expect }) => {
        const input = `<script setup lang="ts">\n${code}\n</script>\n`;
        expect(verifyRuleIds(input, configs, 'fixture.vue')).toEqual(expected);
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

    it('should allow randomUUID from node:crypto', ({ expect }) => {
        const input = 'import { randomUUID } from \'node:crypto\';\nexport const createLockOwner = () => randomUUID();';
        expect(verifyRuleIds(input, configs, 'server/utils/lock.ts')).toEqual([]);
    });

    it('should allow html lang outside pages', ({ expect }) => {
        const input = 'useHead({ htmlAttrs: { lang: () => locale.value } });';
        const filename = 'layers/i18n/app/plugins/locale-head.ts';
        expect(verifyRuleIds(input, configs, filename)).toEqual([]);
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
            'server/routes/proxy.connect.ts',
            [],
        ],
        [
            'server/routes/debug.trace.ts',
            [],
        ],
        [
            'server/api/seed.post.dev.ts',
            [],
        ],
        [
            'server/api/seed.dev.ts',
            ['kikiutils/nitro-route-method-suffix'],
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

    it('should suggest the method before the environment suffix, the only order Nitro reads', ({ expect }) => {
        const { messages } = fixTwice('export default 1;\n', configs, 'server/api/seed.dev.ts');
        expect(messages[0]?.message).toContain('`seed.get.dev.ts`');
    });

    it.for([
        [
            'app/composables/toast.ts',
            'const items = shallowRef([]);',
            ['kikiutils/no-restricted-nuxt-app-syntax'],
        ],
        [
            'layers/auth/app/utils/session.ts',
            'export const session = reactive({});',
            ['kikiutils/no-restricted-nuxt-app-syntax'],
        ],
        [
            'app/composables/toast.ts',
            'const items = ref([]) as Ref<string[]>;',
            ['kikiutils/no-restricted-nuxt-app-syntax'],
        ],
        [
            'app/composables/toast.ts',
            'export function useToast() { const items = shallowRef([]); return items; }',
            [],
        ],
        [
            'app/composables/toast.ts',
            'export const toastDefaults = Object.freeze({ duration: 3000 });',
            [],
        ],
        [
            'app/plugins/toast.client.ts',
            'const items = ref([]);',
            [],
        ],
        [
            'app/utils/session.client.ts',
            'export const session = ref({});',
            ['kikiutils/no-restricted-nuxt-app-syntax'],
        ],
        [
            'app/components/toast.vue',
            '<script setup lang="ts">\nconst items = ref([]);\n</script>\n',
            [],
        ],
        [
            'app/composables/toast.test.ts',
            'const items = ref([]);',
            [],
        ],
        [
            'server/utils/cache.ts',
            'const items = ref([]);',
            [],
        ],
    ] as const)('should forbid module-level state in SSR app modules: %s', (
        [
            filename,
            code,
            expected,
        ],
        { expect },
    ) => {
        expect(verifyRuleIds(code, configs, filename)).toEqual(expected);
    });

    it('should keep both the server and test import restrictions in server test files', ({ expect }) => {
        const input = 'import { getQuery } from \'h3\';\nimport { expect } from \'vitest\';\nexpect(getQuery);\n';
        expect(verifyRuleIds(input, configs, 'server/utils/items.test.ts')).toEqual([
            'kikiutils/no-restricted-nuxt-server-imports',
            'kikiutils/no-restricted-test-imports',
        ]);
    });
});

describe('nuxt configs read from the project root', () => {
    const fixtures = fileURLToPath(new URL('../fixtures', import.meta.url));
    const seoRule = 'kikiutils/no-restricted-nuxt-syntax';

    function createConfigsIn(directory: string, ruleId: string, options?: Parameters<typeof createNuxtConfigs>[0]) {
        vi.spyOn(process, 'cwd').mockReturnValue(directory);
        return filterRules(createNuxtConfigs(options), (id) => id === ruleId);
    }

    it.for([
        [
            'useSeoMeta({ ogTitle: \'Title\' });',
            [seoRule],
        ],
        [
            'useServerSeoMeta({ twitterCard: \'summary\' });',
            [seoRule],
        ],
        [
            'useSeoMeta({ description: \'Description\', ogImage: \'/og.png\', title: \'Title\' });',
            [],
        ],
    ] as const)('should report only meta inferred by the SEO module: %s', ([input, expected], { expect }) => {
        expect(verifyRuleIds(input, createConfigsIn(join(fixtures, 'nuxt-seo'), seoRule), 'fixture.js')).toEqual(expected);
    });

    it.for([
        [
            'nuxt-seo',
            undefined,
            ['kikiutils/no-restricted-nuxt-app-syntax'],
        ],
        [
            'nuxt-hybrid',
            undefined,
            ['kikiutils/no-restricted-nuxt-app-syntax'],
        ],
        [
            'nuxt-spa',
            undefined,
            [],
        ],
        [
            'nuxt-spa',
            true,
            ['kikiutils/no-restricted-nuxt-app-syntax'],
        ],
    ] as const)('should forbid module-level app state only with SSR: %s with ssr %s', (
        [
            fixture,
            ssr,
            expected,
        ],
        { expect },
    ) => {
        const configs = createConfigsIn(join(fixtures, fixture), 'kikiutils/no-restricted-nuxt-app-syntax', ssr === undefined ? {} : { ssr });
        expect(verifyRuleIds('export const count = ref(0);', configs, 'app/states/count.ts')).toEqual(expected);
    });

    it('should detect ssr: false in a config exported without defineNuxtConfig', ({ expect }) => {
        using directory = mkdtempDisposableSync(join(tmpdir(), 'nuxt-eslint-'));
        writeFileSync(join(directory.path, 'nuxt.config.mjs'), 'export default { ssr: false };\n');
        const configs = createConfigsIn(directory.path, 'kikiutils/no-restricted-nuxt-app-syntax');
        expect(verifyRuleIds('export const count = ref(0);', configs, 'app/states/count.ts')).toEqual([]);
    });

    it.for([
        [
            undefined,
            [],
        ],
        [
            '{}',
            [],
        ],
        [
            '{"dependencies":',
            [],
        ],
        [
            '{"devDependencies":{"nuxt-seo-utils":"*"}}',
            [seoRule],
        ],
    ] as const)('should select SEO restrictions from package.json: %s', ([manifest, expected], { expect }) => {
        using directory = mkdtempDisposableSync(join(tmpdir(), 'nuxt-eslint-'));
        if (manifest !== undefined) writeFileSync(join(directory.path, 'package.json'), manifest);
        const configs = createConfigsIn(directory.path, seoRule);
        expect(verifyRuleIds('useSeoMeta({ ogTitle: \'Title\', title: \'Title\' });', configs, 'fixture.js')).toEqual(expected);
    });
});
