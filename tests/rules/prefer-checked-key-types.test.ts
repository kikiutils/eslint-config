import type { TypedFlatConfigItem } from '@antfu/eslint-config';
import type { Linter } from 'eslint';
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
import { fixTwice } from '../_helpers/lint';

const ruleId = 'kikiutils/prefer-checked-key-types';

const declarations = [
    'interface User { id: string; name?: string; readonly role: number }',
    'interface Box<T> { id: string; value: T }',
    'type Shape = { kind: \'a\'; x: 1 } | { kind: \'b\'; y: 2 };',
    'type Level = \'info\' | \'silent\' | \'warn\';',
    'enum Scope { System = \'system\', User = \'user\' }',
    'class Session { id = 1; private token = \'\'; }',
    'export type { Box, Level, Scope, Session, Shape, User };',
].join('\n');

describe('prefer-checked-key-types', { timeout: 30_000 }, () => {
    let configs: TypedFlatConfigItem[];
    const fix = (code: string, imports = '', extension: 'ts' | 'vue' = 'ts') => {
        const input = `${imports}${declarations}\n${code}\n`;
        const {
            messages,
            output,
            refixed,
        } = fixTwice(
            extension === 'vue' ? `<script lang="ts">\n${input}</script>\n` : input,
            configs,
            getTypeAwareFixturePath(extension),
        );

        return {
            imports: output.slice(0, output.indexOf(declarations)),
            messages: messages.map(({ message, messageId }: Linter.LintMessage) => messageId ?? message),
            output: output.slice(output.indexOf(declarations) + declarations.length + 1).replace('</script>\n', '').trimEnd(),
            refixed,
        };
    };

    beforeAll(async () => {
        configs = filterRules(await createConsumerConfigs(), (id) => id === ruleId);
    });

    it.for([
        [
            'type A = Omit<User, \'id\'>;',
            'type A = Except<User, \'id\'>;',
            'Except',
        ],
        [
            'type A = Omit<User, \'id\' | \'name\'> & { id: number };',
            'type A = Except<User, \'id\' | \'name\'> & { id: number };',
            'Except',
        ],
        [
            'interface A extends Omit<User, \'id\'> { id: number }',
            'interface A extends Except<User, \'id\'> { id: number }',
            'Except',
        ],
        [
            'class A implements Omit<User, \'name\' | \'role\'> { id = \'\'; }',
            'class A implements Except<User, \'name\' | \'role\'> { id = \'\'; }',
            'Except',
        ],
        [
            'type A = Omit<Omit<User, \'id\'>, \'name\'>;',
            'type A = Except<Except<User, \'id\'>, \'name\'>;',
            'Except',
        ],
        [
            'type A<T> = Omit<Box<T>, \'id\'>;',
            'type A<T> = Except<Box<T>, \'id\'>;',
            'Except',
        ],
        [
            'type A = Omit<{ [key: number]: unknown; id: string }, \'id\'>;',
            'type A = Except<{ [key: number]: unknown; id: string }, \'id\'>;',
            'Except',
        ],
        [
            `type A = Omit<Partial<{ [key: \`x-\${string}\`]: unknown; id: string }>, 'id'>;`,
            `type A = Except<Partial<{ [key: \`x-\${string}\`]: unknown; id: string }>, 'id'>;`,
            'Except',
        ],
        [
            'type A = Exclude<Level, \'silent\'>;',
            'type A = ExcludeStrict<Level, \'silent\'>;',
            'ExcludeStrict',
        ],
        [
            'type A = Exclude<keyof User, \'id\'>;',
            'type A = ExcludeStrict<keyof User, \'id\'>;',
            'ExcludeStrict',
        ],
        [
            'type A = Exclude<Scope, \'system\'>;',
            'type A = ExcludeStrict<Scope, \'system\'>;',
            'ExcludeStrict',
        ],
        [
            'type A = Extract<Level, \'info\' | \'warn\'>;',
            'type A = ExtractStrict<Level, \'info\' | \'warn\'>;',
            'ExtractStrict',
        ],
    ] as const)('should use the checked helper: %j', (
        [
            input,
            output,
            name,
        ],
        { expect },
    ) => {
        expect(fix(input)).toEqual({
            imports: `import type { ${name} } from 'type-fest';\n\n`,
            messages: [],
            output,
            refixed: false,
        });
    });

    it.for([
        [
            'type A = M<User, { id: number }>;',
            'type A = OverrideProperties<User, { id: number }>;',
            [],
        ],
        [
            'type A = M<Shape, { kind: string }>;',
            'type A = OverrideProperties<Shape, { kind: string }>;',
            [],
        ],
        [
            'type A = M<Record<Scope, 1>, { system: 2 }>;',
            'type A = OverrideProperties<Record<Scope, 1>, { system: 2 }>;',
            [],
        ],
        [
            'type A = M<{ system: 1 }, { [Scope.System]: 2 }>;',
            'type A = OverrideProperties<{ system: 1 }, { [Scope.System]: 2 }>;',
            [],
        ],
        [
            'type A = M<User, { id: number; extra: string }>;',
            undefined,
            ['added'],
        ],
        [
            'type A = M<Shape, { x: string }>;',
            undefined,
            [],
        ],
    ] as const)('should replace Merge only when it overrides existing keys: %j', (
        [
            input,
            output,
            messages,
        ],
        { expect },
    ) => {
        const imports = 'import type { Merge as M, OverrideProperties } from \'type-fest\';\n';
        expect(fix(input, imports)).toMatchObject({
            messages,
            output: output ?? input,
        });
    });

    it('should ignore Merge with a generic type behind an alias', ({ expect }) => {
        const input = 'function f<T extends User>() {\n    type Patch = Partial<T>;\n    return {} as Merge<User, Patch>;\n}';
        expect(fix(input, 'import type { Merge } from \'type-fest\';\n')).toMatchObject({
            messages: [],
            output: input,
        });
    });

    it('should ignore Merge from another package', ({ expect }) => {
        const input = 'type A = Merge<User, { id: number }>;';
        const imports = 'import type { Merge } from \'other\';\n';
        expect(fix(input, imports)).toEqual({
            imports,
            messages: [],
            output: input,
            refixed: false,
        });
    });

    it('should ignore Merge with a union, whose members override different keys', ({ expect }) => {
        const input = 'type A = Merge<User, { id: number } | { role: string }>;';
        const imports = 'import type { Merge } from \'type-fest\';\n';
        expect(fix(input, imports)).toEqual({
            imports,
            messages: [],
            output: input,
            refixed: false,
        });
    });

    it('should reuse an existing import for every use', ({ expect }) => {
        const imports = 'import type { Except as Without } from \'type-fest\';\n';
        expect(fix('type A = Omit<User, \'id\'>;\ntype B = Omit<User, \'role\'>;', imports)).toEqual({
            imports,
            messages: [],
            output: 'type A = Without<User, \'id\'>;\ntype B = Without<User, \'role\'>;',
            refixed: false,
        });
    });

    it('should keep valid built-in utilities in Vue files', ({ expect }) => {
        const input = 'type A = Omit<User, \'id\'>;\ntype B = Omit<User, \'gone\'>;\ntype C = Exclude<Level, \'silent\'>;';
        expect(fix(input, '', 'vue')).toMatchObject({
            messages: ['missing'],
            output: input,
        });
    });

    it.for([
        '/// <reference types="node" />',
        '// @ts-nocheck',
    ])('should insert the import below %s', (directive, { expect }) => {
        expect(fix('type A = Omit<User, \'id\'>;', `${directive}\n`)).toEqual({
            imports: `${directive}\nimport type { Except } from 'type-fest';\n\n`,
            messages: [],
            output: 'type A = Except<User, \'id\'>;',
            refixed: false,
        });
    });

    it('should not turn a file of global declarations into a module', ({ expect }) => {
        const input = 'interface User { id: string }\ninterface Draft extends Omit<User, \'id\'> { id?: string }\n';
        const { messages, output } = fixTwice(input, configs, getTypeAwareFixturePath('ts'));
        expect(messages.map(({ messageId }) => messageId)).toEqual(['unchecked']);
        expect(output).toBe(input);
    });

    it.for([
        [
            'type A = Omit<User, \'id\' | \'gone\'>;',
            'missing',
        ],
        [
            'type A = Omit<User, \'toString\'>;',
            'missing',
        ],
        [
            'type A = Omit<Session, \'token\'>;',
            'missing',
        ],
        [
            'type A = Omit<{ 200: string }, \'200\'>;',
            'missing',
        ],
        [
            'type A = Omit<Shape, \'gone\'>;',
            'missing',
        ],
        [
            'type A = Exclude<Level, \'gone\'>;',
            'missing',
        ],
        [
            'type A = Omit<Record<Scope, number>, \'system\'>;',
            'unchecked',
        ],
        [
            'type Except = 1;\ntype A = Omit<User, \'id\'>;',
            'unchecked',
        ],
    ] as const)('should report without a fix: %j', ([input, messageId], { expect }) => {
        expect(fix(input)).toMatchObject({
            messages: [messageId],
            output: input,
        });
    });

    it.for([
        // Generic sources.
        'type A<T> = Omit<T, \'id\'>;',
        'type A<T extends User> = Omit<Partial<T>, \'id\'>;',
        'type A<T extends User> = Omit<T & User, \'id\'>;',
        'type A<T extends string> = Exclude<T, \'id\'>;',
        `type A<T extends string> = Omit<Record<\`\${T}Id\`, string>, 'userId'>;`,
        'type A<T extends string> = Omit<Record<Uppercase<T>, string>, \'ID\'>;',
        'function f<T extends User>(patch: Partial<T>) { return patch as Omit<typeof patch, \'id\'>; }',
        // Replacing would change the type.
        'type A = Omit<Shape, \'kind\'>;',
        'type A = Omit<{ [key: string]: unknown; id: string }, \'id\'>;',
        'type A = Omit<string, \'length\'>;',
        // Keys that follow another type or were not spelled out.
        'type A = Omit<User, keyof Box<1>> & Box<1>;',
        'type A = Exclude<Level | undefined, undefined>;',
        'type A = Exclude<Scope, Scope.System>;',
        'type A = Exclude<string, \'id\'>;',
        // Other types of the same name.
        'type Omit<T, K> = [T, K];\ntype A = Omit<User, \'id\'>;',
        'namespace N { export type Pair<T, K> = [T, K]; }\nimport Pair = N.Pair;\ntype A = Pair<User, \'id\'>;',
    ])('should ignore: %j', (input, { expect }) => {
        expect(fix(input)).toMatchObject({
            messages: [],
            output: input,
        });
    });
});
