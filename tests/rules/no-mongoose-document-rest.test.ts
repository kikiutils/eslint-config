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

const ruleId = 'kikiutils/no-mongoose-document-rest';

const declarations = [
    'declare class Document<T> { $locals: Record<string, unknown>; toObject(): T }',
    'interface Database { _id: string; name: string; password?: string }',
    'interface Plan { _id: string; author: PlanDocument; databases: Database[]; gitlab?: Database; retention: { daily: number; weekly: number } }',
    'type PlanDocument = Document<Plan> & Plan;',
    'declare const doc: PlanDocument;',
    'declare const docs: PlanDocument[];',
    'declare const lean: Plan;',
    'declare function findOne(): Promise<PlanDocument | null>;',
].join('\n');

describe('no-mongoose-document-rest', { timeout: 30_000 }, () => {
    let configs: TypedFlatConfigItem[];
    const verify = (code: string) => verifyRuleIds(`${declarations}\n${code}\nexport {};\n`, configs, getTypeAwareFixturePath('ts'));

    beforeAll(async () => {
        configs = filterRules(await createConsumerConfigs(), (id) => id === ruleId);
    });

    it.for([
        'const { _id, ...rest } = doc;',
        'const { _id, ...rest } = (await findOne())!;',
        'docs.map(({ _id, ...rest }) => rest);',
        'for (const { _id, ...rest } of docs) console.log(rest);',
        'function toData({ _id, ...rest }: PlanDocument) { return rest; }',
        'function toData<T extends PlanDocument>({ _id, ...rest }: T) { return rest; }',
    ])('should report the rest of a document: %s', (code, { expect }) => {
        expect(verify(code)).toEqual([ruleId]);
    });

    it.for([
        'doc.databases.map(({ _id, password, ...database }) => database);',
        'docs[0]!.databases.filter((database) => database.name).map(({ _id, ...database }) => database);',
        'const { _id, ...database } = doc.databases[0]!;',
        'const { _id, ...database } = doc.databases.find((database) => database.name)!;',
        'for (const { _id, ...database } of doc.databases) console.log(database);',
        'const [{ _id, ...database }] = doc.databases;',
        'const { _id, ...gitlab } = doc.gitlab!;',
        'docs.forEach((plan) => plan.databases?.forEach(({ _id, ...database }) => console.log(database)));',
        'const found = doc.databases.find((database) => database.name);\nif (found) { const { _id, ...database } = found; }',
        'doc.databases.map((item) => { const { _id, ...database } = item; return database; });',
        'for (const item of doc.databases) { const { _id, ...database } = item; }',
        'const { databases } = doc;\ndatabases.map(({ _id, ...database }) => database);',
        'const databases = doc.databases.filter(Boolean).sort();\ndatabases.map(({ _id, ...database }) => database);',
    ])('should report the rest of a subdocument typed as a plain object: %s', (code, { expect }) => {
        expect(verify(code)).toEqual([ruleId]);
    });

    it.for([
        'const copy = { ...doc.databases[0], name: "x" };',
        'const copy = { ...doc.gitlab };',
        'const [database] = doc.databases;\nconst copy = { ...database };',
        'doc.databases.map((database) => ({ ...database, name: "x" }));',
        'for (const database of doc.databases) console.log({ ...database });',
        'const database = doc.databases.find((item) => item.name)!;\nconst copy = { ...database };',
    ])('should report spreading a subdocument typed as a plain object: %s', (code, { expect }) => {
        expect(verify(code)).toEqual([ruleId]);
    });

    it.for([
        'const copy = { ...doc.toObject().databases[0] };',
        'doc.toObject().databases.map((database) => ({ ...database }));',
        'const copy = { ...lean.databases[0] };',
        'const copy = { ...doc.retention };',
        'const [database] = doc.toObject().databases;\nconst copy = { ...database };',
        'const copy = { ...doc.author };',
        'const copy = [...doc.databases];',
        'const { _id, databases } = doc;',
        'const { _id, ...rest } = doc.toObject();',
        'doc.toObject().databases.map(({ _id, ...database }) => database);',
        'docs.map((plan) => plan.toObject()).map(({ _id, ...rest }) => rest);',
        'doc.databases.map(({ _id, name }) => ({ _id, name })).map(({ _id, ...rest }) => rest);',
        'const plan = doc.toObject();\nfor (const item of plan.databases) { const { _id, ...database } = item; }',
        'const { databases } = doc.toObject();\ndatabases.map(({ _id, ...database }) => database);',
        'const items = doc.databases.map(({ _id, name }) => ({ _id, name }));\nitems.map(({ _id, ...rest }) => rest);',
        'function toData(database: Database) { const { _id, ...rest } = database; return rest; }',
        'const { _id, ...rest } = lean;',
        'lean.databases.map(({ _id, ...database }) => database);',
        'const { daily, ...rest } = doc.retention;',
    ])('should allow %s', (code, { expect }) => {
        expect(verify(code)).toEqual([]);
    });
});
