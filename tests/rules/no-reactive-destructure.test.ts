import type { TypedFlatConfigItem } from '@antfu/eslint-config';
import {
    beforeAll,
    describe,
    it,
} from 'vitest';

import {
    createConsumerConfigs,
    filterRules,
    getTypeAwareFixturePath,
} from '../_helpers/configs';
import { verifyRuleIds } from '../_helpers/lint';

const ruleId = 'kikiutils/no-reactive-destructure';

describe('no-reactive-destructure', () => {
    let configs: TypedFlatConfigItem[];
    const verify = (code: string, extension: 'ts' | 'vue' = 'ts') => {
        const script = `import { proxyRefs, reactive, readonly, ref, shallowReactive, toRaw, toRefs } from 'vue';\n${code}\nexport {};\n`;
        const input = extension === 'vue' ? `<script setup lang="ts">\n${script}</script>\n` : script;
        return verifyRuleIds(input, configs, getTypeAwareFixturePath(extension));
    };

    beforeAll(async () => {
        configs = filterRules(await createConsumerConfigs(), (id) => id === ruleId);
    });

    it.for([
        'const [first] = reactive([1]);',
        'const { a } = shallowReactive({ a: 1 });',
        'const { a } = readonly({ a: 1 });',
        'const { a } = proxyRefs({ a: ref(1) });',
        'const state = reactive({ a: 1 });\nconst { a } = state;',
        'export function useX() { return proxyRefs({ a: ref(1) }); }\nconst { a } = useX();',
        'export function useY() { const { a } = reactive({ a: 1 }); return a; }',
        'const useForm = () => { const { name } = reactive({ name: \'\' }); return name; };',
        'const { a } = ref({ a: 1 }).value;',
        'import { state } from \'./@vue/reactivity\';\nconst { a } = state;',
        'export default { setup() { const { a } = reactive({ a: 1 }); return { a }; } };',
    ])('should report destructuring a Vue reactive proxy: %s', { timeout: 30_000 }, (code, { expect }) => {
        expect(verify(code)).toEqual([ruleId]);
    });

    it('should report top-level destructuring in <script setup>', { timeout: 30_000 }, ({ expect }) => {
        expect(verify('const { a } = reactive({ a: 1 });', 'vue')).toEqual([ruleId]);
    });

    it.for([
        'const { a } = toRefs(reactive({ a: 1 }));',
        'function useX() { return { a: ref(1) }; }\nconst { a } = useX();',
        'const state = reactive({ a: 1 });\nfunction onSubmit() { const { a } = state; return a; }',
        'function useForm() { const state = reactive({ a: 1 }); return () => { const { a } = state; return a; }; }',
        'const state = reactive({ a: 1 });\nconst handlers = { submit() { const { a } = state; return a; } };',
        'import { state } from \'./reactive-lookalike\';\nconst { a } = state;',
        'const { a } = toRaw(reactive({ a: 1 }));',
        'type DeepReadonly<T> = { readonly [K in keyof T]: DeepReadonly<T[K]> };\ndeclare const value: DeepReadonly<{ a: number }>;\nconst { a } = value;',
    ])('should allow other destructuring: %s', { timeout: 30_000 }, (code, { expect }) => {
        expect(verify(code)).toEqual([]);
    });
});
