// date-fns is not installed here. As in its own types, the result takes the class of the date, or the one the `in` option creates.
declare module 'date-fns' {
    type DateArg<DateType extends Date> = DateType | number | string;
    interface ContextOptions<DateType extends Date> { in?: (value: Date | number | string) => DateType }

    export function addDays<DateType extends Date, ResultDate extends Date = DateType>(date: DateArg<DateType>, amount: number, options?: ContextOptions<ResultDate>): ResultDate;
    export function format(date: DateArg<Date>, pattern: string): string;
    export function getTime(date: DateArg<Date>): number;
    export function isAfter(date: DateArg<Date>, other: DateArg<Date>): boolean;
    export function isSameDay(date: DateArg<Date>, other: DateArg<Date>): boolean;
    export function parseISO<DateType extends Date = Date>(value: string, options?: ContextOptions<DateType>): DateType;
    export function startOfDay<DateType extends Date, ResultDate extends Date = DateType>(date: DateArg<DateType>, options?: ContextOptions<ResultDate>): ResultDate;
}
