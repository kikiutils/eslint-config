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
} from '../_helpers/configs';
import {
    fixTwice,
    verifyRuleIds,
} from '../_helpers/lint';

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
            'import { x } from \'x\';\n// Counts from the start.\nconst a = new Date();',
            `import { x } from 'x';\n${enhancedDateImport}\n// Counts from the start.\nconst a = new EnhancedDate();`,
        ],
        [
            '// License\n\nconst a = new Date();',
            `// License\n\n${enhancedDateImport}\n\nconst a = new EnhancedDate();`,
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
            'import { format } from \'date-fns\';\nnamespace Helpers { export function formatDate() {} }\nimport formatDate = Helpers.formatDate;\nformat(d, \'p\');',
            `import { format } from 'date-fns';\n${enhancedDateImport}\nnamespace Helpers { export function formatDate() {} }\nimport formatDate = Helpers.formatDate;\nnew EnhancedDate(d).format('p');`,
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
            'dateCall',
        ],
        [
            'import type { EnhancedDate } from \'x\';\nconst a = new Date();',
            'date',
        ],
        [
            'import { type EnhancedDate } from \'x\';\nconst a = new Date();',
            'date',
        ],
        [
            'import { addDays } from \'date-fns\';\nasync function shift() { return addDays(d, await getOffset()); }',
            'dateFns',
        ],
        [
            'import { addDays } from \'date-fns\';\naddDays(/* reason */ d, 1);',
            'dateFns',
        ],
        [
            'import { addDays } from \'date-fns\';\naddDays(d /* start */, 1);',
            'dateFns',
        ],
        [
            'module.exports = new Date();',
            'date',
            'fixture.cjs',
        ],
    ] as const)('should report without fixing when a fix would change behavior or lose code: %s', (
        [
            input,
            messageId,
            filename = 'fixture.ts',
        ],
        { expect },
    ) => {
        const { messages, output } = fixTwice(input, configs, filename);
        expect(messages.map((message) => message.messageId)).toEqual([messageId]);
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
        'z.instanceof(Date);',
        'import * as dates from \'date-fns\';\n[a].map(dates.startOfDay);',
    ])('should allow code without an EnhancedDate equivalent: %s', (input, { expect }) => {
        expect(verifyRuleIds(input, configs, 'fixture.ts')).toEqual([]);
    });

    it.for([
        [
            'new Date(Date.now() - n * 60 * 1000);',
            'new EnhancedDate().subMinutes(n);',
        ],
        [
            'const dayMs = 24 * 60 * 60 * 1000;\nnew EnhancedDate(Date.now() - days * dayMs - i * 1000);',
            'const dayMs = 24 * 60 * 60 * 1000;\nnew EnhancedDate().subHours(days * 24).subSeconds(i);',
        ],
        [
            'const REFRESH_INTERVAL_MS = 60_000;\nnew EnhancedDate(Date.now() + n * REFRESH_INTERVAL_MS);',
            'const REFRESH_INTERVAL_MS = 60_000;\nnew EnhancedDate().addMilliseconds(n * REFRESH_INTERVAL_MS);',
        ],
        [
            'const hours = 5;\nnew EnhancedDate(Date.now() + hours * 3600 * 1000);',
            'const hours = 5;\nnew EnhancedDate().addHours(hours);',
        ],
        [
            'new EnhancedDate(1420070400000 + Number(id >> 22n));',
            'new EnhancedDate(1420070400000).addMilliseconds(Number(id >> 22n));',
        ],
        [
            'new EnhancedDate((payload.exp ?? fallback) * 1000);',
            'EnhancedDate.fromUnixSeconds(payload.exp ?? fallback);',
        ],
        [
            'new EnhancedDate(clock.getTime() + 1500);',
            'new EnhancedDate(clock.getTime()).addMilliseconds(1500);',
        ],
        [
            'new EnhancedDate(d.getFullYear(), d.getMonth(), d.getDate() + 1, 23, 59, 59, 999);',
            'new EnhancedDate(d).startOfDay().addDays(1).endOfDay();',
        ],
        [
            'new EnhancedDate(d.getFullYear(), d.getMonth(), d.getDate());',
            'new EnhancedDate(d).startOfDay();',
        ],
        [
            'new EnhancedDate(d.getFullYear(), d.getMonth() + 1, 0);',
            'new EnhancedDate(d).endOfMonth().startOfDay();',
        ],
        [
            'new EnhancedDate(d.getFullYear(), d.getMonth() - 1, 1);',
            'new EnhancedDate(d).subMonths(1).startOfMonth();',
        ],
        [
            'new EnhancedDate(new EnhancedDate(s).getTime() - 3_600_000);',
            'new EnhancedDate(s).subHours(1);',
        ],
        [
            'const now = Date.now();\nnew EnhancedDate(now + 90_000);',
            'const now = Date.now();\nnew EnhancedDate(now).addSeconds(90);',
        ],
        [
            'new EnhancedDate(d.getFullYear(), d.getMonth() - i, 0, 23, 59, 59, 999);',
            'new EnhancedDate(d).subMonths(i).subMonths(1).endOfMonth();',
        ],
        [
            'new EnhancedDate(d.getFullYear(), d.getMonth() + offset, 1);',
            'new EnhancedDate(d).addMonths(offset).startOfMonth();',
        ],
        [
            'new EnhancedDate(Date.now() + (days + 1) * 24 * 3_600_000);',
            'new EnhancedDate().addHours((days + 1) * 24);',
        ],
        [
            'new EnhancedDate(Date.now() + 1000 * seconds);',
            'new EnhancedDate().addSeconds(seconds);',
        ],
        [
            'new EnhancedDate(new EnhancedDate().getFullYear(), new EnhancedDate().getMonth(), 1);',
            'new EnhancedDate().startOfMonth();',
        ],
    ] as const)('should replace manual date arithmetic: %s', ([input, output], { expect }) => {
        const enhancedInput = `${enhancedDateImport}\n${input}`;
        expect(fixTwice(enhancedInput, configs, 'fixture.ts')).toEqual({
            messages: [],
            output: `${enhancedDateImport}\n${output}`,
            refixed: false,
        });
    });

    it.for([
        'new EnhancedDate(Date.now() + 1000 /* clock skew */);',
        'new EnhancedDate(readSeconds() * 1000 + Date.now());',
        'new EnhancedDate(numericString - 5 * 60 * 1000);',
        'new EnhancedDate(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() || 7) + 1);',
        'async () => new EnhancedDate(d.getTime() - await ttl * 1000);',
    ])('should report date arithmetic without fixing when a fix would change the result, lose a comment or read worse: %s', (input, { expect }) => {
        const { messages, output } = fixTwice(input, configs, 'fixture.ts');
        expect(messages.map((message) => message.messageId)).toEqual(['dateMath']);
        expect(output).toBe(input);
    });

    it('should report an end of day without its last moments, which a fix would add', ({ expect }) => {
        const input = 'new EnhancedDate(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59);';
        const { messages, output } = fixTwice(input, configs, 'fixture.ts');
        expect(messages.map((message) => message.messageId)).toEqual(['incompleteEnd']);
        expect(output).toBe(input);
    });

    it.for([
        'const startedAt = Date.now();\nnew EnhancedDate(Date.now() - startedAt);',
        'new EnhancedDate(Date.now() - job.startedAt);',
        'function f() { const now = now - 1000; return new EnhancedDate(t - now); }',
        'new EnhancedDate(endMs - startMs + 1000);',
        'new EnhancedDate((endUnix - startUnix) * 1000);',
        'new EnhancedDate(Math.floor((end - start) / 1000) * 1000);',
        'new EnhancedDate(seconds % 3600 * 1000);',
        'new EnhancedDate(new EnhancedDate() + 1000);',
        'new EnhancedDate(day + \'T00:00:00Z\');',
        'new EnhancedDate(unknown + 1000);',
        'new EnhancedDate(d.getFullYear(), d.getMonth() + 1, d.getDate());',
        'new EnhancedDate(start.getFullYear(), end.getMonth(), 1);',
        'new EnhancedDate(d.getUTCFullYear(), d.getUTCMonth(), 1);',
        'new EnhancedDate(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, seconds);',
        'new EnhancedDate(days * secondsPerDay * 1000);',
        'new EnhancedDate(d.getFullYear(), d.getMonth(), d.getDate(), 9, 30);',
        'new EnhancedDate(d.getFullYear(), d.getMonth(), 15);',
        'new EnhancedDate(d.getFullYear() + 1, d.getMonth(), d.getDate());',
        'new EnhancedDate(next().getFullYear(), next().getMonth(), 1);',
    ])('should allow elapsed times, strings and dates without an equivalent method: %s', (input, { expect }) => {
        expect(verifyRuleIds(input, configs, 'fixture.ts')).toEqual([]);
    });

    it('should wrap a nested date-fns call that cannot be fixed', ({ expect }) => {
        const input = 'import { addDays, startOfDay } from \'date-fns\';\nasync function f() { return startOfDay(addDays(d, await n)); }';
        const { messages, output } = fixTwice(input, configs, 'fixture.ts');
        expect(messages.map((message) => message.messageId)).toEqual(['dateFns']);
        expect(output).toBe(`import { addDays, startOfDay } from 'date-fns';\n${enhancedDateImport}\nasync function f() { return new EnhancedDate(addDays(d, await n)).startOfDay(); }`);
    });

    describe('with type information', () => {
        let typedConfigs: TypedFlatConfigItem[];
        const declarations = [
            'import { addDays, format, isAfter, startOfDay } from \'date-fns\';',
            'declare class EnhancedDate extends Date { format(pattern?: string): string; isAfter(other: Date): boolean; addDays(amount: number): EnhancedDate; startOfDay(): EnhancedDate }',
            'declare const enhanced: EnhancedDate;',
            'declare const holder: { date: EnhancedDate; maybe?: EnhancedDate };',
            'declare const maybe: EnhancedDate | undefined;',
            'declare const native: Date;',
            'declare const ttlSeconds: number;',
            'declare enum Unit { Hour = 3600000 }',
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
                'new EnhancedDate(maybe ?? enhanced).addDays(1);',
            ],
            [
                'addDays(enhanced as EnhancedDate, 1);',
                '(enhanced as EnhancedDate).addDays(1);',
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
            [
                'new EnhancedDate(enhanced.getTime() - ttlSeconds * 1000);',
                'enhanced.subSeconds(ttlSeconds);',
            ],
            [
                'new EnhancedDate((maybe ?? enhanced).getTime() + 2 * Unit.Hour);',
                'new EnhancedDate(maybe ?? enhanced).addHours(2);',
            ],
            [
                'new EnhancedDate(native.getTime() + ttlSeconds % 60 * 1000);',
                'new EnhancedDate(native).addSeconds(ttlSeconds % 60);',
            ],
            [
                'new EnhancedDate(90_000 + ttlSeconds);',
                'new EnhancedDate(ttlSeconds).addSeconds(90);',
            ],
            [
                'new EnhancedDate(enhanced.getFullYear(), enhanced.getMonth(), enhanced.getDate() - enhanced.getDay());',
                'enhanced.startOfDay().subDays(enhanced.getDay()).startOfDay();',
            ],
            [
                'startOfDay(holder.date);',
                'new EnhancedDate(holder.date).startOfDay();',
            ],
            [
                'startOfDay(holder.maybe!);',
                'new EnhancedDate(holder.maybe!).startOfDay();',
            ],
            [
                'new EnhancedDate(holder.date.getTime() + 2 * Unit.Hour);',
                'new EnhancedDate(holder.date).addHours(2);',
            ],
            [
                'startOfDay(holder.date as EnhancedDate);',
                'new EnhancedDate(holder.date as EnhancedDate).startOfDay();',
            ],
            [
                'startOfDay(holder.maybe ?? enhanced);',
                'new EnhancedDate(holder.maybe ?? enhanced).startOfDay();',
            ],
        ] as const)('should use types to choose the receiver: %s', { timeout: 30_000 }, ([input, output], { expect }) => {
            const result = fixTwice(`${declarations}\n${input}\nexport {};\n`, typedConfigs, getTypeAwareFixturePath('ts'));
            expect(result).toEqual({
                messages: [],
                output: `${declarations}\n${output}\nexport {};\n`,
                refixed: false,
            });
        });

        // By default, vue-tsc does not check what a component's `v-model` writes, so the ref must keep accepting plain dates.
        it.for([
            [
                'const a = ref(new Date());\nstartOfDay(a.value);',
                'const a = ref<Date>(new EnhancedDate());\nnew EnhancedDate(a.value).startOfDay();',
            ],
            [
                'const a = shallowRef(new Date(0));',
                'const a = shallowRef<Date>(new EnhancedDate(0));',
            ],
            [
                'const a = ref(startOfDay(new Date()));',
                'const a = ref<Date>(new EnhancedDate().startOfDay());',
            ],
            [
                'const a = ref(parseISO(\'2026-01-01\'));',
                'const a = ref<Date>(EnhancedDate.fromISO(\'2026-01-01\'));',
            ],
            [
                'const a = ref<Date>(new Date());',
                'const a = ref<Date>(new EnhancedDate());',
            ],
            [
                'const a = ref<Date | null>(new Date());',
                'const a = ref<Date | null>(new EnhancedDate());',
            ],
            [
                'const a: Ref<Date | null> = ref(new Date());',
                'const a: Ref<Date | null> = ref(new EnhancedDate());',
            ],
            [
                'const a = ref(new Date().getTime());',
                'const a = ref(new EnhancedDate().getTime());',
            ],
            [
                'const a = ref(getTime(new Date()));',
                'const a = ref(getTime(new EnhancedDate()));',
            ],
            [
                'const a = toRaw(new Date());',
                'const a = toRaw(new EnhancedDate());',
            ],
        ] as const)('should keep the type of a ref: %s', { timeout: 30_000 }, ([input, output], { expect }) => {
            const declarations = [
                'import { getTime, parseISO, startOfDay } from \'date-fns\';',
                'import { ref, shallowRef, toRaw } from \'vue\';',
                'import type { Ref } from \'vue\';',
                'declare class EnhancedDate extends Date { static fromISO(value: string): EnhancedDate; startOfDay(): EnhancedDate }',
            ].join('\n');

            expect(fixTwice(`${declarations}\n${input}\nexport {};\n`, typedConfigs, getTypeAwareFixturePath('ts'))).toEqual({
                messages: [],
                output: `${declarations}\n${output}\nexport {};\n`,
                refixed: false,
            });
        });

        it.for([
            [
                '<script setup lang="ts">',
                'ref<Date>(new EnhancedDate())',
            ],
            [
                '<script setup>',
                'ref(new EnhancedDate())',
            ],
        ] as const)('should add type arguments only to TypeScript: %s', { timeout: 30_000 }, ([tag, expected], { expect }) => {
            expect(fixTwice(`${tag}\nimport { ref } from 'vue';\nconst a = ref(new Date());\n</script>\n`, typedConfigs, getTypeAwareFixturePath('vue'))).toEqual({
                messages: [],
                output: `${tag}\nimport { ref } from 'vue';\n${enhancedDateImport}\nconst a = ${expected};\n</script>\n`,
                refixed: false,
            });
        });

        it('should keep the type of a ref when the inner date is fixed first', { timeout: 30_000 }, ({ expect }) => {
            const code = 'import { startOfDay } from \'date-fns\';\nimport { ref } from \'vue\';\nconst a = ref(startOfDay(new Date()));\nexport {};\n';
            expect(fixTwice(code, typedConfigs, getTypeAwareFixturePath('ts'))).toEqual({
                messages: [],
                output: `import { startOfDay } from 'date-fns';\nimport { ref } from 'vue';\n${enhancedDateImport}\nconst a = ref<Date>(new EnhancedDate().startOfDay());\nexport {};\n`,
                refixed: false,
            });
        });

        it.for([
            [
                'class EnhancedDate { constructor(readonly label: string) {} }\nnew Date(0);',
                ['date'],
            ],
            [
                'function render(EnhancedDate: string) { return [EnhancedDate, new Date(0)]; }',
                ['date'],
            ],
            [
                'interface EnhancedDate { label: string }\nnew Date(0);',
                ['date'],
            ],
            [
                'class EnhancedDate { constructor(readonly id: number) {} }\nnew EnhancedDate(native.getTime() + 90_000);',
                [],
            ],
            [
                'class EnhancedDate { constructor(readonly label: string) {} }\nstartOfDay(native);',
                ['dateFns'],
            ],
        ] as const)('should not use an unrelated EnhancedDate: %s', { timeout: 30_000 }, ([code, messageIds], { expect }) => {
            const input = `import { startOfDay } from 'date-fns';\ndeclare const native: Date;\n${code}\nexport {};\n`;
            const { messages, output } = fixTwice(input, typedConfigs, getTypeAwareFixturePath('ts'));
            expect(output).toBe(input);
            expect(messages.map((message) => message.messageId)).toEqual(messageIds);
        });

        describe('for Nuxt auto-imports', () => {
            const declareGlobals = (formatDateSource: string) => [
                'import { format, startOfDay } from \'date-fns\';',
                'declare global {',
                '    const EnhancedDate: typeof import(\'@kikiutils/shared/classes/enhanced-date\').EnhancedDate;',
                `    const formatDate: typeof import('${formatDateSource}').formatDate;`,
                '}',
                'declare const native: Date;',
            ].join('\n');

            // The project service keeps the last text of each file, whose globals the other files would see.
            const fixInProject = (input: string, name: string) => {
                const path = getTypeAwareFixturePath('ts', name);
                const result = fixTwice(input, typedConfigs, path);
                verifyRuleIds('export {};\n', typedConfigs, path);
                return result;
            };

            it('should rely on globals that come from the shared package', { timeout: 30_000 }, ({ expect }) => {
                const declarations = declareGlobals('@kikiutils/shared/datetime');
                const input = `${declarations}\nnew Date(0);\nstartOfDay(native);\nformat(native, 'p');\nformatDate(native, 'P');\nexport {};\n`;
                expect(fixInProject(input, 'app/fixture')).toEqual({
                    messages: [],
                    output: `${declarations}\nnew EnhancedDate(0);\nnew EnhancedDate(native).startOfDay();\nformatDate(native, 'p');\nformatDate(native, 'P');\nexport {};\n`,
                    refixed: false,
                });
            });

            it.for([
                'app/service-worker/fixture',
                'fixture',
            ])('should import in %s, which Nuxt does not transform', { timeout: 30_000 }, (name, { expect }) => {
                const declarations = declareGlobals('@kikiutils/shared/datetime');
                const [dateFnsImport, ...globals] = declarations.split('\n');
                expect(fixInProject(`${declarations}\nnew Date(0);\nformat(native, 'p');\nexport {};\n`, name)).toEqual({
                    messages: [],
                    output: `${[
                        dateFnsImport,
                        enhancedDateImport,
                        formatDateImport,
                        ...globals,
                    ].join('\n')}\nnew EnhancedDate(0);\nformatDate(native, 'p');\nexport {};\n`,
                    refixed: false,
                });
            });

            it('should rely on a class that `server/utils` exports for Nitro', { timeout: 30_000 }, ({ expect }) => {
                const declarations = 'declare global { const EnhancedDate: typeof import(\'../../server/utils/date\').EnhancedDate; }';
                expect(fixInProject(`${declarations}\nnew Date(0);\nexport {};\n`, 'server/fixture')).toEqual({
                    messages: [],
                    output: `${declarations}\nnew EnhancedDate(0);\nexport {};\n`,
                    refixed: false,
                });
            });

            it('should only report when the global of that name is something else', { timeout: 30_000 }, ({ expect }) => {
                const input = 'declare global { const EnhancedDate: typeof import(\'date-fns\').addDays; }\nnew Date(0);\nexport {};\n';
                const { messages, output } = fixInProject(input, 'app/fixture');
                expect(output).toBe(input);
                expect(messages.map((message) => message.messageId)).toEqual(['date']);
            });

            it('should not replace a formatDate of the project, which a template may use', { timeout: 30_000 }, ({ expect }) => {
                const declarations = declareGlobals('../../app/utils/date');
                expect(fixInProject(`${declarations}\nformat(native, 'p');\nexport {};\n`, 'app/fixture')).toEqual({
                    messages: [],
                    output: `${declarations}\nnew EnhancedDate(native).format('p');\nexport {};\n`,
                    refixed: false,
                });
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
                const [dateFnsImport, ...rest] = zonedDeclarations.split('\n');
                expect(fixTwice(`${zonedDeclarations}\nformat(zoned, 'p');\nexport {};\n`, typedConfigs, getTypeAwareFixturePath('ts'))).toEqual({
                    messages: [],
                    output: `${[
                        dateFnsImport,
                        formatDateImport,
                        ...rest,
                    ].join('\n')}\nformatDate(zoned, 'p');\nexport {};\n`,
                    refixed: false,
                });
            });
        });
    });
});
