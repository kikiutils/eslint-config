/* eslint-disable ts/no-empty-object-type, ts/no-explicit-any, ts/no-redundant-type-constituents, ts/no-unsafe-function-type, typefest/prefer-type-fest-value-of -- Kept as close to Vue's own declarations as possible. */
// Mirrors the `@vue/reactivity` declarations the rules match by name, so tests need no `vue` dependency.
declare module '@vue/reactivity' {
    type Builtin = Date | Error | Function | Primitive | RegExp;
    type IfAny<T, Y, N> = 0 extends 1 & T ? Y : N;
    type Primitive = bigint | boolean | null | number | string | symbol | undefined;

    const RefSymbol: unique symbol;
    const RawSymbol: unique symbol;
    const ReactiveMarkerSymbol: unique symbol;
    const ShallowRefMarker: unique symbol;

    export type DeepReadonly<T> = T extends Builtin ? T : T extends Map<infer K, infer V> ? ReadonlyMap<DeepReadonly<K>, DeepReadonly<V>> : T extends ReadonlyMap<infer K, infer V> ? ReadonlyMap<DeepReadonly<K>, DeepReadonly<V>> : T extends WeakMap<infer K, infer V> ? WeakMap<DeepReadonly<K>, DeepReadonly<V>> : T extends Set<infer U> ? ReadonlySet<DeepReadonly<U>> : T extends ReadonlySet<infer U> ? ReadonlySet<DeepReadonly<U>> : T extends WeakSet<infer U> ? WeakSet<DeepReadonly<U>> : T extends Promise<infer U> ? Promise<DeepReadonly<U>> : T extends Ref<infer U, unknown> ? Readonly<Ref<DeepReadonly<U>>> : T extends {} ? { readonly [K in keyof T]: DeepReadonly<T[K]> } : Readonly<T>;

    type DistributeRef<T> = T extends Ref<infer V, unknown> ? V : T;

    export type Reactive<T> = (T extends readonly any[] ? ReactiveMarker : {}) & UnwrapNestedRefs<T>;

    export type ShallowReactive<T> = ShallowReactiveBrand & T;

    type ShallowReactiveBrand = ShallowReactiveBrandClass;

    export type ShallowRef<T = any, S = T> = Ref<T, S> & { [ShallowRefMarker]?: true };
    export type ShallowUnwrapRef<T> = T extends ShallowReactiveBrand ? T : { [K in keyof T]: DistributeRef<T[K]> };

    export type ToRef<T> = IfAny<T, Ref<T>, [T] extends [Ref] ? T : Ref<T>>;
    export type ToRefs<T = any> = { [K in keyof T]: ToRef<T[K]> };

    export type UnwrapNestedRefs<T> = T extends Ref ? T : UnwrapRefSimple<T>;
    export type UnwrapRef<T> = T extends ShallowRef<infer V, unknown> ? V : T extends Ref<infer V, unknown> ? UnwrapRefSimple<V> : UnwrapRefSimple<T>;
    type UnwrapRefSimple<T> = T extends Builtin | Ref | RefUnwrapBailTypes[keyof RefUnwrapBailTypes] | { [RawSymbol]?: true } ? T : T extends ShallowReactiveBrand ? T : T extends Map<infer K, infer V> ? Map<K, UnwrapRefSimple<V>> & UnwrapRef<Omit<T, keyof Map<any, any>>> : T extends WeakMap<infer K, infer V> ? UnwrapRef<Omit<T, keyof WeakMap<any, any>>> & WeakMap<K, UnwrapRefSimple<V>> : T extends Set<infer V> ? Set<UnwrapRefSimple<V>> & UnwrapRef<Omit<T, keyof Set<any>>> : T extends WeakSet<infer V> ? UnwrapRef<Omit<T, keyof WeakSet<any>>> & WeakSet<UnwrapRefSimple<V>> : T extends readonly any[] ? { [K in keyof T]: UnwrapRefSimple<T[K]> } : T extends object ? { [P in keyof T]: P extends symbol ? T[P] : UnwrapRef<T[P]> } : T;
    export interface ReactiveMarker {
        [ReactiveMarkerSymbol]?: void;
    }

    export interface Ref<T = any, S = T> {
        [RefSymbol]: true;
        get value(): T;
        set value(_: S);
    }

    export interface RefUnwrapBailTypes {}

    class ShallowReactiveBrandClass {
        private __shallowReactiveBrand?;
    }

    export function proxyRefs<T extends object>(objectWithRefs: T): ShallowUnwrapRef<T>;
    export function reactive<T extends object>(target: T): Reactive<T>;
    export function readonly<T extends object>(target: T): DeepReadonly<UnwrapNestedRefs<T>>;
    export function ref<T>(value: T): [T] extends [Ref] ? IfAny<T, Ref<T>, T> : Ref<UnwrapRef<T>, T | UnwrapRef<T>>;
    export function ref<T = any>(): Ref<T | undefined>;
    export function shallowReactive<T extends object>(target: T): ShallowReactive<T>;
    export function shallowRef<T>(value: T): Ref extends T ? T extends Ref ? IfAny<T, ShallowRef<T>, T> : ShallowRef<T> : ShallowRef<T>;
    export function toRaw<T>(observed: T): T;
    export function toRefs<T extends object>(object: T): ToRefs<T>;
}

declare module 'vue' {
    export * from '@vue/reactivity';
}
