import type { TypedFlatConfigItem } from '@antfu/eslint-config';
import {
    beforeAll,
    describe,
    it,
} from 'vitest';

import {
    createConsumerConfigs,
    createSyntaxConfigs,
    filterRules,
    getTypeAwareFixturePath,
} from '../utils/configs';
import {
    fixTwice,
    verifyRuleIds,
} from '../utils/lint';

const ruleId = 'kikiutils/prefer-enhanced-date';
const enhancedDateImport = 'import { EnhancedDate } from \'@kikiutils/shared/classes/enhanced-date\';';
const formatDateImport = 'import { formatDate } from \'@kikiutils/shared/datetime\';';

describe('prefer-enhanced-date', () => {
    let configs: TypedFlatConfigItem[];

    beforeAll(async () => {
        configs = createSyntaxConfigs(await createConsumerConfigs(), (id) => id === ruleId);
    });

    it.for([
        [
            'const a = new Date(value);',
            `${enhancedDateImport}\n\nconst a = new EnhancedDate(value);`,
        ],
        [
            'import { x } from \'x\'; // shared helpers\nconst a = new Date(Date.now() + Date.parse(s));',
            `import { x } from 'x'; // shared helpers\n${enhancedDateImport}\nconst a = new EnhancedDate(Date.now() + Date.parse(s));`,
        ],
        [
            '#!/usr/bin/env node\nconsole.info(new Date());',
            `#!/usr/bin/env node\n${enhancedDateImport}\n\nconsole.info(new EnhancedDate());`,
        ],
        [
            '/** Local midnight. */\nexport function today() { return new Date(); }',
            `${enhancedDateImport}\n\n/** Local midnight. */\nexport function today() { return new EnhancedDate(); }`,
        ],
        [
            '\'use strict\';\nfunction today(): Date { return new Date(); }',
            `'use strict';\n\n${enhancedDateImport}\nfunction today(): Date { return new EnhancedDate(); }`,
        ],
        [
            'import { EnhancedDate } from \'#imports\';\nconst a = new Date();',
            'import { EnhancedDate } from \'#imports\';\nconst a = new EnhancedDate();',
        ],
        [
            'import { x } from \'x\'; const a = new Date();',
            `import { x } from 'x';\n${enhancedDateImport} const a = new EnhancedDate();`,
        ],
        [
            'const a = new EnhancedDate();\nconst b = new Date();',
            'const a = new EnhancedDate();\nconst b = new EnhancedDate();',
        ],
        [
            '<script setup lang="ts">\nconst a = new Date();\n</script>\n',
            `<script setup lang="ts">\n${enhancedDateImport}\n\nconst a = new EnhancedDate();\n</script>\n`,
            'fixture.vue',
        ],
    ] as const)('should replace native Date creation: %s', (
        [
            input,
            output,
            filename = 'fixture.ts',
        ],
        { expect },
    ) => {
        expect(fixTwice(input, configs, filename)).toEqual({
            messages: [],
            output,
            refixed: false,
        });
    });

    it.for([
        [
            'import { format, parseISO, startOfToday, startOfWeek } from \'date-fns\';\nformat(d, \'yyyy\');\nstartOfWeek(d, { weekStartsOn: 1 });\nparseISO(s);\nstartOfToday();',
            `import { format, parseISO, startOfToday, startOfWeek } from 'date-fns';\n${formatDateImport}\n${enhancedDateImport}\n`
            + 'formatDate(d, \'yyyy\');\nnew EnhancedDate(d).startOfWeek({ weekStartsOn: 1 });\nEnhancedDate.fromISO(s);\nEnhancedDate.startOfToday();',
        ],
        [
            'import * as dateFns from \'date-fns\';\nimport { subDays } from \'date-fns/subDays\';\ndateFns.isBefore(a, b);\nsubDays(a, 2);\ndateFns.formatDate(a, \'p\');\ndateFns.parse(s, \'yyyy\', a);\ndateFns.fromUnixTime(t);',
            `import * as dateFns from 'date-fns';\nimport { subDays } from 'date-fns/subDays';\n${enhancedDateImport}\n${formatDateImport}\n`
            + 'new EnhancedDate(a).isBefore(b);\nnew EnhancedDate(a).subDays(2);\nformatDate(a, \'p\');\nEnhancedDate.fromFormat(s, \'yyyy\', a);\nEnhancedDate.fromUnixSeconds(t);',
        ],
        [
            'import { addDays, format, isValid } from \'date-fns\';\naddDays(new Date(s), 1);\nformat(new Date(), \'p\');\nisValid(new Date(s));',
            `import { addDays, format, isValid } from 'date-fns';\n${enhancedDateImport}\nnew EnhancedDate(s).addDays(1);\nnew EnhancedDate().format('p');\nnew EnhancedDate(s).isValid();`,
        ],
        [
            'import { addDays, isToday } from \'date-fns\';\naddDays((prepare(), d), /* next day */ (n + 1));\naddDays(d, 1 // calendar day\n);\n[isToday(a), isToday(b)];',
            `import { addDays, isToday } from 'date-fns';\n${enhancedDateImport}\nnew EnhancedDate((prepare(), d)).addDays(/* next day */ (n + 1));\n`
            + 'new EnhancedDate(d).addDays(1 // calendar day\n);\n[new EnhancedDate(a).isToday(), new EnhancedDate(b).isToday()];',
        ],
        [
            'import { addDays, format, isValid, parseISO, startOfDay } from \'date-fns\';\nstartOfDay(addDays(d, 1));\nformat(startOfDay(parseISO(s)), \'p\');\nisValid((addDays(d, 1)));',
            `import { addDays, format, isValid, parseISO, startOfDay } from 'date-fns';\n${enhancedDateImport}\n`
            + 'new EnhancedDate(d).addDays(1).startOfDay();\nEnhancedDate.fromISO(s).startOfDay().format(\'p\');\n(new EnhancedDate(d).addDays(1)).isValid();',
        ],
        [
            'import { format } from \'date-fns\';\nfunction formatDate() {}\nformat(d, \'p\');',
            `import { format } from 'date-fns';\n${enhancedDateImport}\nfunction formatDate() {}\nnew EnhancedDate(d).format('p');`,
        ],
        [
            'import { format } from \'date-fns\';\nformatDate(d);\nformat(d, \'p\');',
            `import { format } from 'date-fns';\n${enhancedDateImport}\nformatDate(d);\nnew EnhancedDate(d).format('p');`,
        ],
        [
            'import { formatDate } from \'date-fns\';\nformatDate(d, \'p\');',
            `import { formatDate } from 'date-fns';\n${enhancedDateImport}\nnew EnhancedDate(d).format('p');`,
        ],
    ] as const)('should replace date-fns calls with EnhancedDate: %s', ([input, output], { expect }) => {
        expect(fixTwice(input, configs, 'fixture.ts')).toEqual({
            messages: [],
            output,
            refixed: false,
        });
    });

    it.for([
        [
            'const a = Date();',
            'fixture.ts',
        ],
        [
            'import type { EnhancedDate } from \'x\';\nconst a = new Date();',
            'fixture.ts',
        ],
        [
            'import { addDays } from \'date-fns\';\nasync function shift() { return addDays(d, await getOffset()); }',
            'fixture.ts',
        ],
        [
            'import { addDays } from \'date-fns\';\naddDays(/* reason */ d, 1);',
            'fixture.ts',
        ],
        [
            'module.exports = new Date();',
            'fixture.cjs',
        ],
    ] as const)('should report without fixing when a fix would change behavior or lose code: %s', ([input, filename], { expect }) => {
        const { messages, output } = fixTwice(input, configs, filename);
        expect(messages.map((message) => message.ruleId)).toEqual([ruleId]);
        expect(output).toBe(input);
    });

    it.for([
        'class Date {}\nconst a = new Date();',
        'const a: Date = value;\nconst b = value instanceof Date;',
        'import * as dates from \'date-fns\';\nregisterDateAdapter(dates);',
        'import * as dates from \'date-fns\';\nconst transforms = [dates.startOfDay];',
        'import { addDays } from \'date-fns\';\ndeclare const args: [Date, number];\naddDays(...args);',
        'import type { FormatOptions } from \'date-fns\';\nimport { zhTW } from \'date-fns/locale\';\nimport { format } from \'date-fns/fp\';\nformat(\'yyyy\')(a);',
        'import { formatISO, fromUnixTime, isValid, startOfDay } from \'date-fns\';\nisValid(a);\nformatISO(a);\nfromUnixTime(t, { in: tz });\n[a].map(startOfDay);',
        'import { TZDate } from \'@date-fns/tz\';\nimport { startOfDay } from \'date-fns\';\nstartOfDay(new TZDate(t, \'Asia/Taipei\'));',
        'import * as tz from \'@date-fns/tz\';\nimport { addDays, startOfDay } from \'date-fns\';\nstartOfDay(addDays(new tz.TZDate(t, \'Asia/Taipei\'), 1));',
    ])('should allow code without an EnhancedDate equivalent: %s', (input, { expect }) => {
        expect(verifyRuleIds(input, configs, 'fixture.ts')).toEqual([]);
    });

    it('should wrap a nested date-fns call that cannot be fixed', ({ expect }) => {
        const input = 'import { addDays, startOfDay } from \'date-fns\';\nasync function f() { return startOfDay(addDays(d, await n)); }';
        const { messages, output } = fixTwice(input, configs, 'fixture.ts');
        expect(messages.map((message) => message.ruleId)).toEqual([ruleId]);
        expect(output).toBe(`import { addDays, startOfDay } from 'date-fns';\n${enhancedDateImport}\nasync function f() { return new EnhancedDate(addDays(d, await n)).startOfDay(); }`);
    });

    describe('with type information', () => {
        let typedConfigs: TypedFlatConfigItem[];
        const declarations = [
            'import { addDays, format, isAfter, startOfDay } from \'date-fns\';',
            'declare class EnhancedDate extends Date { format(pattern?: string): string; isAfter(other: Date): boolean; addDays(amount: number): EnhancedDate; startOfDay(): EnhancedDate }',
            'declare const enhanced: EnhancedDate;',
            'declare const maybe: EnhancedDate | undefined;',
            'declare const native: Date;',
        ].join('\n');

        beforeAll(async () => {
            typedConfigs = filterRules(await createConsumerConfigs(), (id) => id === ruleId);
        });

        it.for([
            [
                'addDays(enhanced, 1);',
                'enhanced.addDays(1);',
            ],
            [
                'addDays(maybe ?? enhanced, 1);',
                '(maybe ?? enhanced).addDays(1);',
            ],
            [
                'addDays((maybe ?? enhanced) as EnhancedDate, 1);',
                '((maybe ?? enhanced) as EnhancedDate).addDays(1);',
            ],
            [
                'startOfDay(addDays(enhanced, 1));',
                'enhanced.addDays(1).startOfDay();',
            ],
            [
                'isAfter(addDays(enhanced, 1), native);',
                'enhanced.addDays(1).isAfter(native);',
            ],
            [
                'isAfter(enhanced, native);',
                'enhanced.isAfter(native);',
            ],
            [
                'format(enhanced, \'p\');',
                'enhanced.format(\'p\');',
            ],
            [
                'addDays(native, 1);',
                'new EnhancedDate(native).addDays(1);',
            ],
        ] as const)('should call methods on an existing EnhancedDate without wrapping it: %s', { timeout: 30_000 }, ([input, output], { expect }) => {
            const result = fixTwice(`${declarations}\n${input}\nexport {};\n`, typedConfigs, getTypeAwareFixturePath('ts'));
            expect(result).toEqual({
                messages: [],
                output: `${declarations}\n${output}\nexport {};\n`,
                refixed: false,
            });
        });

        // EnhancedDate works in the system time zone, so rewriting these would change the result.
        describe('for a Date subclass with its own time zone', () => {
            const zonedDeclarations = [
                'import { addDays, format, isSameDay, parseISO, startOfDay } from \'date-fns\';',
                'declare class TZDateMini extends Date { readonly timeZone: string }',
                'declare class TZDate extends TZDateMini {}',
                'declare const tz: (value: Date | number | string) => TZDate;',
                'declare const maybeZoned: Date | TZDate;',
                'declare const native: Date;',
                'declare const zoned: TZDate;',
            ].join('\n');

            it.for([
                'startOfDay(zoned);',
                'startOfDay(maybeZoned);',
                'startOfDay(addDays(zoned, 1));',
                'isSameDay(zoned, native);',
                'isSameDay(Date.now(), zoned);',
                'startOfDay(native, { in: tz });',
                'parseISO(\'2026-01-01\', { in: tz });',
            ])('should leave date-fns calls that keep the time zone: %s', { timeout: 30_000 }, (code, { expect }) => {
                const input = `${zonedDeclarations}\n${code}\nexport {};\n`;
                expect(fixTwice(input, typedConfigs, getTypeAwareFixturePath('ts'))).toEqual({
                    messages: [],
                    output: input,
                    refixed: false,
                });
            });

            it('should still use the shared formatDate, which passes the date through', { timeout: 30_000 }, ({ expect }) => {
                const { output } = fixTwice(`${zonedDeclarations}\nformat(zoned, 'p');\nexport {};\n`, typedConfigs, getTypeAwareFixturePath('ts'));
                expect(output).toContain('\nformatDate(zoned, \'p\');\n');
            });
        });
    });
});
