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

const ruleId = 'kikiutils/no-mongoose-lean';

const declarations = [
    'interface Plan { _id: string; name: string }',
    'interface QueryOptions { lean?: Record<string, unknown> | boolean; limit?: number; populate?: string }',
    'interface Query<T> extends Promise<T> { lean<R = T>(value?: unknown): Query<R>; mongooseOptions(): QueryOptions; paginate<O extends QueryOptions>(options?: O): Promise<T>; sort(key: string): Query<T> }',
    'declare const PlanModel: { find(filter?: object, projection?: null, options?: QueryOptions): Query<Plan[]>; paginate<O extends QueryOptions>(filter: object, options?: O): Promise<Plan[]> };',
    'declare const person: { lean(): void };',
    'declare function setStyle(style: { lean: boolean }): void;',
].join('\n');

describe('no-mongoose-lean', { timeout: 30_000 }, () => {
    let configs: TypedFlatConfigItem[];
    const verify = (code: string) => verifyRuleIds(`${declarations}\n${code}\nexport {};\n`, configs, getTypeAwareFixturePath('ts'));

    beforeAll(async () => {
        configs = filterRules(await createConsumerConfigs(), (id) => id === ruleId);
    });

    it.for([
        'await PlanModel.find().lean();',
        'await PlanModel.find().lean<{ name: string }[]>().sort("name");',
        'const query = PlanModel.find();\nawait query.sort("name").lean({ getters: true });',
        'declare const query: ReturnType<typeof PlanModel.find> | undefined;\nawait query?.lean();',
        'await PlanModel.find({}, null, { lean: true });',
        'await PlanModel.find().paginate({ lean: true });',
        'await PlanModel.paginate({}, { lean: true, limit: 5 });',
        'const options: QueryOptions = { lean: { getters: true } };',
    ])('should report %s', (code, { expect }) => {
        expect(verify(code)).toEqual([ruleId]);
    });

    it.for([
        'await PlanModel.find().sort("name");',
        'await PlanModel.find({}, null, { lean: false });',
        'if (PlanModel.find().mongooseOptions().lean) console.log(1);',
        'await PlanModel.find({ lean: true });',
        'await PlanModel.paginate({ lean: true }, { limit: 5 });',
        'person.lean();',
        'setStyle({ lean: true });',
        'const style = { lean: true };',
    ])('should allow %s', (code, { expect }) => {
        expect(verify(code)).toEqual([]);
    });
});
