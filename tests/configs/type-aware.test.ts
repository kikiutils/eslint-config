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
import {
    fixTwice,
    verifyRuleIds,
} from '../_helpers/lint';

const ruleIds = [
    'kikiutils/promise-function-async',
    'ts/await-thenable',
    'ts/no-base-to-string',
    'ts/no-floating-promises',
    'ts/no-for-in-array',
    'ts/no-misused-promises',
    'ts/no-misused-spread',
    'ts/no-unnecessary-type-assertion',
    'ts/return-await',
    'ts/switch-exhaustiveness-check',
    'typefest/prefer-type-fest-array-values',
];

const wrap = (extension: 'ts' | 'vue', code: string) => extension === 'vue' ? `<script lang="ts">\n${code}\n</script>\n` : code;

describe('type-aware configs', () => {
    let configs: TypedFlatConfigItem[];

    beforeAll(async () => {
        configs = filterRules(
            await createConsumerConfigs(),
            (id) => id === 'require-await' || id === 'ts/require-await' || id.startsWith('typefest/') || ruleIds.includes(id),
        );
    });

    it.for([
        'ts',
        'vue',
    ] as const)('should enable the typed checks in %s without consumer parser overrides', { timeout: 30_000 }, (extension, { expect }) => {
        const code = [
            'async function run(): Promise<void> {',
            '    const pending = Promise.resolve();',
            '    pending;',
            '    [1].forEach(async () => { await pending; });',
            '    await 42;',
            '    for (const key in [1, 2]) { console.log(key); }',
            '    const message = String({ value: 1 });',
            '    const copy = { ...new Map([[\'key\', 1]]) };',
            '}',
            'async function load() { try { return Promise.resolve(1); } catch { return 0; } }',
            'function immediate() { return Promise.resolve(1); }',
            'function identity(value: number): number { return value as number; }',
            'type State = \'idle\' | \'ready\' | null | undefined;',
            'function handle(state: State): void {',
            '    switch (state) { case \'idle\': return; }',
            '}',
            'const values = [\'idle\', \'ready\'] as const;',
            'type Value = (typeof values)[number];',
            'export { run, load, immediate, identity, handle };',
            'export type { Value };',
        ].join('\n');

        const messages = verifyRuleIds(wrap(extension, code), configs, getTypeAwareFixturePath(extension));
        expect(messages.sort()).toEqual([...ruleIds].sort());
    });

    it.for([
        'ts',
        'vue',
    ] as const)('should apply the shared async policy in %s', { timeout: 30_000 }, (extension, { expect }) => {
        const input = 'function load() { return Promise.resolve(1); }\nasync function immediate() { return 2; }';
        const output = 'async function load() { return await Promise.resolve(1); }\nasync function immediate() { return 2; }';
        expect(fixTwice(wrap(extension, input), configs, getTypeAwareFixturePath(extension))).toEqual({
            messages: [],
            output: wrap(extension, output),
            refixed: false,
        });
    });

    it.for([
        'fixture.js',
        'tsdown.config.ts',
        'tool.config.mts',
        'tool.config.cts',
    ])('should allow async wrappers without typed parsing or checks in syntax-only files: %s', (filename, { expect }) => {
        const code = 'Promise.resolve(); async function run() { return 1; } Object.keys({ id: 1 });';
        expect(verifyRuleIds(code, configs, filename)).toEqual([]);
    });
});
