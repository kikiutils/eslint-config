import {
    describe,
    it,
} from 'vitest';

import {
    createRuleConfig,
    verifyRuleIds,
} from '../_helpers/lint';

const ruleConfig = createRuleConfig('no-silent-catch');

describe('no-silent-catch', () => {
    it.for([
        'promise.catch(() => {});',
        'promise.catch(() => undefined);',
        'promise.catch(() => null);',
        'promise?.catch(() => void 0);',
        'promise.catch(function () { return; });',
    ])('should report a callback that swallows the rejection: %s', (input, { expect }) => {
        expect(verifyRuleIds(input, ruleConfig)).toEqual(['kikiutils/no-silent-catch']);
    });

    it.for([
        'promise.catch(() => { /* A failed prefetch only skips the cache. */ });',
        'promise.catch(\n    // A failed prefetch only skips the cache.\n    () => undefined,\n);',
        'promise.catch(() => false);',
        'promise.catch(() => void report());',
        'promise.catch(() => { return false; });',
        'promise.catch(() => { report(); return; });',
        'promise.catch((error) => { report(error); });',
        'promise.catch(report);',
        'promise.catch();',
    ])('should allow a handled or explained rejection: %s', (input, { expect }) => {
        expect(verifyRuleIds(input, ruleConfig)).toEqual([]);
    });
});
