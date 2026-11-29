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
} from '../utils/configs';
import { verifyRuleIds } from '../utils/lint';

const ruleId = 'kikiutils/promise-function-async';

// A Promise intersected with data members, shaped like Nuxt's `AsyncData`.
const declarations = [
    'type AsyncData = { data: { value: number } } & Promise<{ data: { value: number } }>;',
    'declare function useAsyncData(): AsyncData;',
    'declare function fetchData(): Promise<{ data: { value: number } }>;',
].join('\n');

describe('promise-function-async', () => {
    let configs: TypedFlatConfigItem[];
    const verify = (code: string, extension: 'ts' | 'vue' = 'ts') => {
        const script = `${declarations}\n${code}\nexport {};\n`;
        const input = extension === 'vue' ? `<script lang="ts">\n${script}</script>\n` : script;
        return verifyRuleIds(input, configs, getTypeAwareFixturePath(extension));
    };

    beforeAll(async () => {
        configs = filterRules(await createConsumerConfigs(), (id) => id === ruleId);
    });

    it.for([
        'function load() { return fetchData(); }',
        'function load(fresh: boolean) { return fresh ? fetchData() : Promise.resolve(null); }',
    ])('should report a function returning a plain Promise: %s', { timeout: 30_000 }, (code, { expect }) => {
        expect(verify(code)).toEqual([ruleId]);
    });

    it.for([
        'function useList() { return useAsyncData(); }',
        [
            'function useMode(reactive: true): AsyncData;',
            'function useMode(reactive: false): Promise<{ data: { value: number } }>;',
            'function useMode(reactive: boolean) { return reactive ? useAsyncData() : fetchData(); }',
        ].join('\n'),
    ].flatMap((code) => [
        {
            code,
            extension: 'ts' as const,
        },
        {
            code,
            extension: 'vue' as const,
        },
    ]))('should allow a function whose return type has members beyond a Promise in $extension: $code', { timeout: 30_000 }, ({ code, extension }, { expect }) => {
        expect(verify(code, extension)).toEqual([]);
    });
});
