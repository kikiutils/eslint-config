import type { TypedFlatConfigItem } from '@antfu/eslint-config';
import {
    beforeAll,
    describe,
    it,
} from 'vitest';

import { createNuxtConfigs } from '../../src/nuxt';
import {
    createConsumerConfigs,
    filterRules,
    getTypeAwareFixturePath,
} from '../_helpers/configs';
import { verifyRuleIds } from '../_helpers/lint';

const ruleId = 'kikiutils/no-reactive-composable-return';

describe('no-reactive-composable-return', () => {
    let configs: TypedFlatConfigItem[];
    const verify = (code: string, name = 'composables/fixture') => verifyRuleIds(
        `import { proxyRefs, reactive, readonly, ref, shallowReactive } from 'vue';\n${code}\n`,
        configs,
        getTypeAwareFixturePath('ts', name),
    );

    beforeAll(async () => {
        configs = filterRules(
            [
                ...await createConsumerConfigs(),
                ...createNuxtConfigs({ ssr: true }),
            ],
            (id) => id === ruleId,
        );
    });

    it.for([
        'export function useCheckIn() { const count = ref(0); return proxyRefs({ count }); }',
        'export const useSession = () => reactive({ user: null });',
        'export function useForm() { const form = shallowReactive({ name: \'\' }); return form; }',
        'export function useForm(ready: boolean) { return ready ? reactive({ name: \'\' }) : undefined; }',
        'function createForm() { return reactive({ name: \'\' }); }\nexport function useForm() { return createForm(); }',
        'export default function () { return reactive({ name: \'\' }); }',
    ])('should report an exported composable returning a reactive proxy: %s', { timeout: 30_000 }, (code, { expect }) => {
        expect(verify(code)).toEqual([ruleId]);
    });

    it.for([
        ['export function useCheckIn() { const count = ref(0); return { count }; }'],
        ['export function useItems() { const items = ref([]); return readonly(items); }'],
        ['export function useCount() { return { reset() { return reactive({ count: 0 }); } }; }'],
        ['export function createForm() { return reactive({ name: \'\' }); }'],
        ['export const createForm = () => reactive({ name: \'\' });'],
        ['function useForm() { return reactive({ name: \'\' }); }\nexport const { name } = useForm();'],
        [
            'export function useForm() { return reactive({ name: \'\' }); }',
            'fixture',
        ],
    ] as const)('should allow other returns and files outside composables: %s', { timeout: 30_000 }, ([code, name], { expect }) => {
        expect(verify(code, name)).toEqual([]);
    });

    it('should skip JavaScript composables, which have no type information', ({ expect }) => {
        const input = 'import { reactive } from \'vue\';\nexport function useForm() { return reactive({ name: \'\' }); }\n';
        expect(verifyRuleIds(input, configs, 'composables/use-form.js')).toEqual([]);
    });
});
