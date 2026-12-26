export type Reactive<T> = { [K in keyof T]: T[K] };

export declare const state: Reactive<{ a: number }>;
