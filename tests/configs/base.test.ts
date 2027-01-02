import type { TypedFlatConfigItem } from '@antfu/eslint-config';
import { antfu } from '@antfu/eslint-config';
import {
    beforeAll,
    describe,
    it,
} from 'vitest';

import { createBaseConfigs } from '../../src/base';
import { createVueConfig } from '../../src/vue';
import {
    createFormatterConfigs,
    createSyntaxConfigs,
} from '../_helpers/configs';
import {
    fixTwice,
    verifyRuleIds,
} from '../_helpers/lint';

describe.concurrent('base eslint config factory', () => {
    it.for([
        {
            environment: 'node',
            getRules: () => createBaseConfigs().find((config) => config.name === 'kikiutils/javascript')?.rules,
            name: 'createBaseConfigs by default',
        },
        {
            environment: 'bun',
            getRules: () => createBaseConfigs('bun').find((config) => config.name === 'kikiutils/javascript')?.rules,
            name: 'createBaseConfigs',
        },
        {
            environment: 'node',
            getRules: async () => (await createVueConfig()).rules,
            name: 'createVueConfig by default',
        },
        {
            environment: 'bun',
            getRules: async () => (await createVueConfig('bun')).rules,
            name: 'createVueConfig',
        },
    ])('should sort imports for $environment in $name', async ({ environment, getRules }, { expect }) => {
        expect((await getRules())?.['perfectionist/sort-imports']).toMatchObject([
            'error',
            { environment },
        ]);
    });

    it('should group alias imports between external and relative imports', async ({ expect }) => {
        const configs = createSyntaxConfigs(
            await antfu({ typescript: true }, createBaseConfigs()),
            (id) => id === 'perfectionist/sort-imports',
        );

        const input = 'import { c } from \'~/c\';\nimport { b } from \'@/b\';\nimport { z } from \'zod\';\nimport { a } from \'#app\';\nimport { y } from \'./y\';\n';
        expect(fixTwice(input, configs, 'fixture.ts')).toEqual({
            messages: [],
            output: 'import { z } from \'zod\';\n\nimport { a } from \'#app\';\nimport { b } from \'@/b\';\nimport { c } from \'~/c\';\n\nimport { y } from \'./y\';\n',
            refixed: false,
        });
    });

    describe('list layout', () => {
        let configs: TypedFlatConfigItem[];

        beforeAll(async () => {
            configs = await createFormatterConfigs(() => false);
        });

        it.for([
            {
                input: 'const a = [1, 2];\n',
                output: 'const a = [\n    1,\n    2,\n];\n',
            },
            {
                input: 'const a = [\n    1,\n];\n',
                output: 'const a = [1];\n',
            },
            {
                input: 'const a = [{\n    x: 1,\n    y: 2,\n}];\n',
                output: 'const a = [\n    {\n        x: 1,\n        y: 2,\n    },\n];\n',
            },
            {
                input: 'const [a, b, c] = d;\n',
                output: 'const [\n    a,\n    b,\n    c,\n] = d;\n',
            },
            {
                input: 'const [\n    a,\n    b,\n] = c;\n',
                output: 'const [a, b] = c;\n',
            },
            {
                input: 'const a = { b: {\n    x: 1,\n    y: 2,\n} };\n',
                output: 'const a = {\n    b: {\n        x: 1,\n        y: 2,\n    },\n};\n',
            },
            {
                input: 'const { a, b, c } = d;\n',
                output: 'const {\n    a,\n    b,\n    c,\n} = d;\n',
            },
            {
                input: 'import { a, b } from \'c\';\n',
                output: 'import {\n    a,\n    b,\n} from \'c\';\n',
            },
        ])('should converge on one layout for $input', ({ input, output }, { expect }) => {
            expect(fixTwice(input, configs, 'fixture.ts')).toEqual({
                messages: [],
                output,
                refixed: false,
            });
        });
    });

    describe('restricted patterns', () => {
        let configs: TypedFlatConfigItem[];

        beforeAll(async () => {
            configs = createSyntaxConfigs(
                await antfu({ typescript: true }, createBaseConfigs()),
                (id) => [
                    'kikiutils/no-restricted-test-imports',
                    'kikiutils/no-silent-catch',
                    'no-empty',
                    'no-restricted-imports',
                    'no-restricted-syntax',
                ].includes(id),
            );
        });

        it.for([
            [
                'if (error instanceof AxiosError) handle();',
                'no-restricted-syntax',
            ],
            [
                'const filter = structuredClone(countFilter);',
                'no-restricted-syntax',
            ],
            [
                'await navigator.clipboard.writeText(text);',
                'no-restricted-syntax',
            ],
            [
                'await window.navigator.clipboard?.write([item]);',
                'no-restricted-syntax',
            ],
            [
                'const { copied, copy } = useClipboard({ legacy: true });',
                'no-restricted-syntax',
            ],
            [
                'const clipboard = useClipboard();',
                'no-restricted-syntax',
            ],
            [
                'const notFound = new Response(\'Not Found\', { status: 404 });',
                'no-restricted-syntax',
            ],
            [
                'export const ok = Response.json({ ok: true });',
                'no-restricted-syntax',
            ],
            [
                'try { run(); } catch {}',
                'no-empty',
            ],
            [
                'promise.catch(() => {});',
                'kikiutils/no-silent-catch',
            ],
            [
                'import { x } from \'pkg/libs/_internals/x\'; x();',
                'no-restricted-imports',
            ],
            [
                'import type { Except, MergeExclusive } from \'type-fest\';',
                'no-restricted-imports',
            ],
        ] as const)('should report %s', ([input, ruleId], { expect }) => {
            expect(verifyRuleIds(input, configs, 'fixture.ts')).toEqual([ruleId]);
        });

        it('should keep the private import restriction in test files', ({ expect }) => {
            const input = 'import { expect } from \'vitest\';\nimport { x } from \'pkg/_internals/x\';\nexpect(x);';
            expect(verifyRuleIds(input, configs, 'fixture.test.ts').sort()).toEqual([
                'kikiutils/no-restricted-test-imports',
                'no-restricted-imports',
            ]);
        });

        it.for([
            'try { run(); } catch { /* The fallback below covers it. */ }',
            'import { x } from \'./_internals/x\'; x();',
            'import type { ExclusifyUnion } from \'type-fest\';',
            'if (typeof navigator.clipboard?.writeText === \'function\') await navigator.clipboard.readText();',
            'const { text } = useClipboard({ read: true });',
            'export const createNotFound = () => new Response(\'Not Found\', { status: 404 });',
            'export function handle() { const ok = Response.json({ ok: true }); return ok; }',
        ])('should allow %s', (input, { expect }) => {
            expect(verifyRuleIds(input, configs, 'fixture.ts')).toEqual([]);
        });

        it.for([
            'fixture.d.ts',
            'fixture.d.mts',
        ])('should allow CommonJS export assignments in %s', (filename, { expect }) => {
            const input = 'declare module \'legacy\' {\n    function legacy(): void;\n    export = legacy;\n}\n';
            expect(verifyRuleIds(input, configs, filename)).toEqual([]);
            expect(verifyRuleIds(input, configs, 'fixture.ts')).toEqual(['no-restricted-syntax']);
        });
    });

    describe('restricted test syntax', () => {
        let configs: TypedFlatConfigItem[];

        beforeAll(async () => {
            configs = createSyntaxConfigs(
                await antfu({ typescript: true }, createBaseConfigs()),
                (id) => id.startsWith('kikiutils/no-restricted-test-') || id === 'no-restricted-syntax',
            );
        });

        it.for([
            [
                'fixture.test.ts',
                'await new Promise((resolve) => setTimeout(resolve, 100));',
                ['kikiutils/no-restricted-test-syntax'],
            ],
            [
                'fixture.test.ts',
                'await new Promise((resolve) => { setTimeout(resolve, 100); });',
                ['kikiutils/no-restricted-test-syntax'],
            ],
            [
                'fixture.test.ts',
                'await Bun.sleep(100);',
                ['kikiutils/no-restricted-test-syntax'],
            ],
            [
                'fixture.test.ts',
                'import { setTimeout as sleep } from \'node:timers/promises\';\nawait sleep(100);',
                ['kikiutils/no-restricted-test-imports'],
            ],
            [
                'fixture.test.ts',
                'if (error instanceof AxiosError) handle();',
                ['no-restricted-syntax'],
            ],
            [
                'fixture.test.ts',
                'vi.useFakeTimers();\nsetTimeout(run, 100);\nvi.advanceTimersByTime(100);',
                [],
            ],
            [
                'fixture.test.ts',
                'await new Promise((resolve) => stream.once(\'close\', resolve));',
                [],
            ],
            [
                'fixture.test.ts',
                'const onChange = vi.fn();',
                ['kikiutils/no-restricted-test-syntax'],
            ],
            [
                'fixture.test.ts',
                'const onChange = vi.fn<(value: string) => void>();\nconst load = vi.fn(async (id: string) => id);',
                [],
            ],
            [
                'fixture.test.ts',
                'expectTypeOf(fetchUser(id)).resolves.toEqualTypeOf<User>();',
                ['kikiutils/no-restricted-test-syntax'],
            ],
            [
                'fixture.test.ts',
                'const promise = fetchUser(id);\nexpectTypeOf(promise).resolves.toEqualTypeOf<User>();\nexpectTypeOf(await promise).toEqualTypeOf<User>();',
                [],
            ],
            [
                'fixture.ts',
                'await new Promise((resolve) => setTimeout(resolve, 100));',
                [],
            ],
        ] as const)('should forbid fixed waits, untyped mocks and unawaited type-asserted calls only in test files: %s %s', (
            [
                filename,
                code,
                expected,
            ],
            { expect },
        ) => {
            expect(verifyRuleIds(code, configs, filename)).toEqual(expected);
        });
    });

    describe('assertion detection', () => {
        let configs: TypedFlatConfigItem[];

        beforeAll(async () => {
            configs = createSyntaxConfigs(
                await antfu({ typescript: true }, createBaseConfigs()),
                (id) => id === 'test/expect-expect',
            );
        });

        it.for([
            [
                'it(\'case\', () => { run(); });',
                ['test/expect-expect'],
            ],
            [
                'it(\'case\', () => { expectTypeOf(run).returns.toBeNumber(); });',
                [],
            ],
            [
                'it(\'case\', ({ expect }) => { expectLeaf(expect, run()); });',
                [],
            ],
            [
                'it(\'case\', ({ expect }) => { expect.soft(run()).toBe(1); });',
                [],
            ],
        ] as const)('should count expect and assert helpers as assertions: %s', ([body, expected], { expect }) => {
            expect(verifyRuleIds(`import { it } from 'vitest';\n${body}`, configs, 'fixture.test.ts')).toEqual(expected);
        });
    });
});
