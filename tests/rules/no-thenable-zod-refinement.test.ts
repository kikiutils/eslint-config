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

const ruleId = 'kikiutils/no-thenable-zod-refinement';

// Minimal Zod and Mongoose shapes: Zod objects carry `_zod`, and a Mongoose Query is a thenable, not a Promise.
const declarations = [
    'interface Check<T> { _zod: { check: (value: T) => unknown } }',
    'interface Schema<T> {',
    '    _zod: unknown;',
    '    check: (...checks: Array<((payload: { value: T }) => unknown) | Check<T>>) => Schema<T>;',
    '    refine: (fn: (value: T) => unknown, params?: string) => Schema<T>;',
    '    superRefine: (fn: (value: T, ctx: unknown) => unknown) => Schema<T>;',
    '}',
    'declare const z: { objectId: () => Schema<string>; refine: <T>(fn: (value: T) => unknown) => Check<T> };',
    'interface Query<T> { exec: () => Promise<T>; then: <R>(onfulfilled?: (value: T) => R) => Promise<R> }',
    'declare function exists(id: string): Query<{ _id: string } | null>;',
    'declare const other: { refine: (fn: (value: string) => unknown) => void };',
    'declare function branded(id: string): Promise<boolean> & { readonly __brand?: true };',
    'interface ResponsePromise<T> extends Promise<T> { json: () => Promise<unknown> }',
    'declare function request(id: string): ResponsePromise<boolean>;',
    'interface FlagPromise extends Promise<boolean> { id: string }',
    'declare function flag(id: string): FlagPromise;',
    'declare function cached(id: string): { then: (resolve: (value: boolean) => void) => void };',
].join('\n');

describe('no-thenable-zod-refinement', () => {
    let configs: TypedFlatConfigItem[];
    const verify = (code: string) => verifyRuleIds(`${declarations}\n${code}\nexport {};\n`, configs, getTypeAwareFixturePath('ts'));

    beforeAll(async () => {
        configs = filterRules(await createConsumerConfigs(), (id) => id === ruleId);
    });

    it.for([
        'z.objectId().refine((id) => exists(id));',
        'z.objectId().superRefine((id) => exists(id));',
        'z.objectId().check(z.refine((id: string) => exists(id)));',
        'z.objectId().check(() => undefined, (payload) => exists(payload.value));',
        'function find(id: string) { return exists(id); }\nz.objectId().refine(find);',
        'z.objectId().refine((id) => id ? exists(id) : true);',
        'z.objectId().refine((id) => cached(id));',
    ])('should report a refinement returning a non-Promise thenable: %s', { timeout: 30_000 }, (code, { expect }) => {
        expect(verify(code)).toEqual([ruleId]);
    });

    it.for([
        'z.objectId().refine(async (id) => !!await exists(id));',
        'z.objectId().refine((id) => exists(id).exec());',
        'z.objectId().refine((id) => id.length > 0, \'Invalid\');',
        'other.refine((id) => exists(id));',
        'z.objectId().refine((id) => branded(id));',
        'z.objectId().refine((id) => request(id));',
        'z.objectId().refine((id) => flag(id));',
    ])('should allow Promise and synchronous refinements: %s', { timeout: 30_000 }, (code, { expect }) => {
        expect(verify(code)).toEqual([]);
    });
});
