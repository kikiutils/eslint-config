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

const ruleId = 'kikiutils/prefer-exclusify-union';

describe('prefer-exclusify-union', { timeout: 30_000 }, () => {
    let configs: TypedFlatConfigItem[];
    const verify = (code: string, extension: 'ts' | 'vue' = 'ts') => {
        const script = `import type { ExclusifyUnion } from 'type-fest';\n${code}\nexport {};\n`;
        const input = extension === 'vue' ? `<script setup lang="ts">\n${script}</script>\n` : script;
        return verifyRuleIds(input, configs, getTypeAwareFixturePath(extension));
    };

    beforeAll(async () => {
        configs = filterRules(await createConsumerConfigs(), (id) => id === ruleId);
    });

    it.for([
        'type A = { a: string; b?: never } | { a?: never; b: string };',
        'type A = { kind: 1; a: string } | { kind: 2; a?: never };',
        'type A = { a: 1; b?: never; on: true } | { a?: never; b: [1]; on: false } | { a?: never; b: 1[]; on: true };',
        'type A<T> = { error: unknown; ok: false; value?: never } | { ok: true; value: T };',
        'type A = { c: 1 } & ({ a: 1; b?: never } | { a?: never; b: 1 });',
        'interface Base { c: 1 }\ninterface A extends Base { a: 1; b?: never }\ninterface B extends Base { a?: never; b: 1 }\nfunction run(options: A | B) {}',
        'type A = { a: string; b?: never } | { a?: never; b: string } | A[];',
    ])('should report a hand-written exclusive union: %s', (code, { expect }) => {
        expect(verify(code)).toEqual([ruleId]);
    });

    it.for([
        'type A = { a: string } | { b: string };',
        'type A = ExclusifyUnion<{ a: string } | { b: string }>;\ntype B = A | { a: number; b: number };',
        'type A = { a?: undefined } | { a: string };',
        'type A = { a?: never; b: 1 } | { b: 2 };',
        'type A = { a?: never } | null | string;',
    ])('should allow %s', (code, { expect }) => {
        expect(verify(code)).toEqual([]);
    });

    it.for([
        'defineProps<{ a: string; b?: never } | { a?: never; b: string }>();',
        'type Props = { c: 1 } & Target;\ntype Target = { a: string; b?: never } | { a?: never; b: string };\nwithDefaults(defineProps<Props>(), {});',
        'interface Props { a?: never | string; children: Node[] }\ntype Node = Props & ({ b: 1; d?: never } | { b?: never; d: Node });\ndefineProps<Node>();',
    ])('should allow types Vue resolves for props: %s', (code, { expect }) => {
        expect(verify(code, 'vue')).toEqual([]);
    });

    it.for([
        'type Target = { a: string; b?: never } | { a?: never; b: string };\ndefineProps<{ c: string }>();\nconst target = ref<Target>();',
        'type Target = { a: string; b?: never } | { a?: never; b: string };\ninterface Props { target: Target }\ndefineProps<Props>();',
        'defineProps<{ target: { a: string; b?: never } | { a?: never; b: string } }>();',
    ])('should report other types in a Vue component: %s', (code, { expect }) => {
        expect(verify(code, 'vue')).toEqual([ruleId]);
    });
});
