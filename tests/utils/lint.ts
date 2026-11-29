import { Linter } from 'eslint';
import type { Arrayable } from 'type-fest';

import { kikiutilsPlugin } from '../../src/_internals/rules';

type RuleName = keyof typeof kikiutilsPlugin.rules;

export function createRuleConfig(name: RuleName, ...options: unknown[]): Linter.Config {
    return {
        plugins: { kikiutils: kikiutilsPlugin },
        rules: {
            [`kikiutils/${name}`]: [
                'error',
                ...options,
            ],
        },
    };
}

// `refixed` is true when a second pass still changes the output, which means the fixes do not converge.
export function fixTwice(input: string, config: Arrayable<Linter.Config>, filename?: string) {
    const linter = new Linter();
    const options = { filename };
    const { messages, output } = linter.verifyAndFix(input, config, options);
    return {
        messages,
        output,
        refixed: linter.verifyAndFix(output, config, options).fixed,
    };
}

export function verifyRuleIds(input: string, config: Arrayable<Linter.Config>, filename?: string) {
    return new Linter().verify(input, config, { filename }).map((message) => message.ruleId);
}
