# Changelog

## v12.8.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v12.7.1...v12.8.0)

### 🚀 Enhancements

- Require `ExclusifyUnion` for mutually exclusive unions ([6e76973](https://github.com/kikiutils/eslint-config/commit/6e76973))
- Disallow rest destructuring of Mongoose documents ([debb12c](https://github.com/kikiutils/eslint-config/commit/debb12c))
- Disallow lean Mongoose queries and spreading subdocuments ([f875d01](https://github.com/kikiutils/eslint-config/commit/f875d01))
- **vue:** Disallow static `aria-*` attributes without a value ([eee8397](https://github.com/kikiutils/eslint-config/commit/eee8397))

### 💅 Refactors

- Rename the Mongoose rest rule and simplify typed rules ([99432d3](https://github.com/kikiutils/eslint-config/commit/99432d3))

### 🏡 Chore

- Upgrade deps ([752cd01](https://github.com/kikiutils/eslint-config/commit/752cd01))

### ❤️ Contributors

- Kiki-kanri

## v12.7.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v12.7.0...v12.7.1)

### 🩹 Fixes

- Align `style/list-style` limits with the deprecated newline rules ([19b73a9](https://github.com/kikiutils/eslint-config/commit/19b73a9))

### 📖 Documentation

- Update AGENTS.md ([c02e1a3](https://github.com/kikiutils/eslint-config/commit/c02e1a3))

### 🏡 Chore

- Upgrade deps ([d279d9f](https://github.com/kikiutils/eslint-config/commit/d279d9f))

### ❤️ Contributors

- Kiki-kanri

## v12.7.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v12.6.0...v12.7.0)

### 🚀 Enhancements

- **base:** Report empty value imports with no-empty-import ([4969b05](https://github.com/kikiutils/eslint-config/commit/4969b05))
- **type-aware:** Require key-checked type-fest helpers with prefer-checked-key-types ([f8a9373](https://github.com/kikiutils/eslint-config/commit/f8a9373))
- **typescript:** Turn off ts/prefer-literal-enum-member ([1b956ad](https://github.com/kikiutils/eslint-config/commit/1b956ad))
- **base:** Report lossy JSON serialization and unsafe buffer conversions ([acc93bf](https://github.com/kikiutils/eslint-config/commit/acc93bf))
- **base:** Report collection and iterator mistakes that fail silently ([76ff1da](https://github.com/kikiutils/eslint-config/commit/76ff1da))
- **base:** Report response bodies on statuses that cannot have one ([ea71cd8](https://github.com/kikiutils/eslint-config/commit/ea71cd8))
- **base:** Report removeEventListener calls that cannot match a listener ([3b67dad](https://github.com/kikiutils/eslint-config/commit/3b67dad))

### 🩹 Fixes

- **nuxt:** Point eventHandler imports to defineEventHandler ([673b54b](https://github.com/kikiutils/eslint-config/commit/673b54b))
- Stop false reports on correct code and a crash in custom rules ([1c4ec41](https://github.com/kikiutils/eslint-config/commit/1c4ec41))
- Correct the documented and declared peer requirements ([d02a415](https://github.com/kikiutils/eslint-config/commit/d02a415))

### 💅 Refactors

- **base:** Replace eslint-plugin-promise with unicorn rules ([2c1be19](https://github.com/kikiutils/eslint-config/commit/2c1be19))
- **vue:** Report better-tailwindcss/no-deprecated-classes as an error ([437e651](https://github.com/kikiutils/eslint-config/commit/437e651))
- **rules:** Remove unreachable branches and share the import source check ([1899ec9](https://github.com/kikiutils/eslint-config/commit/1899ec9))

### 📦 Build

- Build before linting in the release script ([544e674](https://github.com/kikiutils/eslint-config/commit/544e674))

### 🏡 Chore

- Upgrade deps ([5522562](https://github.com/kikiutils/eslint-config/commit/5522562))

### ✅ Tests

- Cover unprotected rule behavior and drop redundant cases ([31e1c01](https://github.com/kikiutils/eslint-config/commit/31e1c01))

### ❤️ Contributors

- Kiki-kanri

## v12.6.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v12.5.1...v12.6.0)

### 🚀 Enhancements

- **base:** Replace manual date arithmetic with EnhancedDate methods in prefer-enhanced-date ([eacc2d9](https://github.com/kikiutils/eslint-config/commit/eacc2d9))
- **base:** Allow string spreads in ts/no-misused-spread ([00d7a87](https://github.com/kikiutils/eslint-config/commit/00d7a87))
- **vue:** Report duplicate useTemplateRef keys with no-duplicate-template-refs ([e3693c2](https://github.com/kikiutils/eslint-config/commit/e3693c2))
- **base:** Ban useClipboard from VueUse in no-restricted-syntax ([2acb643](https://github.com/kikiutils/eslint-config/commit/2acb643))
- **nuxt:** Ban crypto.randomUUID in no-restricted-nuxt-syntax ([8f37cd8](https://github.com/kikiutils/eslint-config/commit/8f37cd8))

### 🩹 Fixes

- **base:** Rely on auto-imports and skip unrelated names in prefer-enhanced-date ([00f0e88](https://github.com/kikiutils/eslint-config/commit/00f0e88))
- **base:** Keep refs accepting plain dates in prefer-enhanced-date ([4f95f83](https://github.com/kikiutils/eslint-config/commit/4f95f83))

### 💅 Refactors

- **base:** Remove no-wrapped-comment ([2094330](https://github.com/kikiutils/eslint-config/commit/2094330))

### 🏡 Chore

- Upgrade deps ([20b1bd7](https://github.com/kikiutils/eslint-config/commit/20b1bd7))
- Upgrade deps ([eba7452](https://github.com/kikiutils/eslint-config/commit/eba7452))

### ❤️ Contributors

- Kiki-kanri

## v12.5.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v12.5.0...v12.5.1)

### 🩹 Fixes

- **nuxt:** Accept every route suffix Nitro reads in nitro-route-method-suffix ([8dc6c43](https://github.com/kikiutils/eslint-config/commit/8dc6c43))
- **base:** Keep date-fns calls on Date subclasses such as TZDate in prefer-enhanced-date ([a57d405](https://github.com/kikiutils/eslint-config/commit/a57d405))

### 🏡 Chore

- Upgrade deps ([963dcff](https://github.com/kikiutils/eslint-config/commit/963dcff))

### ❤️ Contributors

- Kiki-kanri

## v12.5.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v12.4.0...v12.5.0)

### 🚀 Enhancements

- **base:** Forbid module-level Response instances, whose body can be sent only once ([6d3449c](https://github.com/kikiutils/eslint-config/commit/6d3449c))
- **base:** Forbid vi.stubEnv('TZ') in tests, which cannot switch the Date time zone inside thread workers ([fa6fce4](https://github.com/kikiutils/eslint-config/commit/fa6fce4))
- **base:** Forbid expectTypeOf(call()).resolves in tests, which runs the call without awaiting it ([6016ae1](https://github.com/kikiutils/eslint-config/commit/6016ae1))

### 🩹 Fixes

- **generate-package-exports:** Verify exports when TMPDIR is a symlink ([b796967](https://github.com/kikiutils/eslint-config/commit/b796967))
- **upgrade-dependencies:** Match the -c flag with " $* " ([99deb48](https://github.com/kikiutils/eslint-config/commit/99deb48))
- **base:** Restore antfu's no-restricted-syntax disable for declaration files ([19bb39d](https://github.com/kikiutils/eslint-config/commit/19bb39d))
- **types:** Satisfy exactOptionalPropertyTypes from tsconfigs 8.1.0 ([cf0bcb9](https://github.com/kikiutils/eslint-config/commit/cf0bcb9))
- **base:** Turn off perfectionist/sort-variable-declarations, whose fix reorders initializers with side effects ([893c1ca](https://github.com/kikiutils/eslint-config/commit/893c1ca))
- **base:** Drop the vi.stubEnv('TZ') test restriction, which only fails under --pool=threads and flags working tests under the default forks pool ([c161583](https://github.com/kikiutils/eslint-config/commit/c161583))

### 📖 Documentation

- **readme:** Trim to install, a minimal usage example and caveats ([196a40d](https://github.com/kikiutils/eslint-config/commit/196a40d))

### 📦 Build

- **tsdown:** Use a glob entry so every src file becomes a subpath export ([49bedc5](https://github.com/kikiutils/eslint-config/commit/49bedc5))

### 🏡 Chore

- Upgrade deps ([755f6ab](https://github.com/kikiutils/eslint-config/commit/755f6ab))
- **package:** Prefill author ([3cf91e7](https://github.com/kikiutils/eslint-config/commit/3cf91e7))
- Upgrade deps ([660a3a9](https://github.com/kikiutils/eslint-config/commit/660a3a9))
- **package:** Fill in keywords ([9112d7e](https://github.com/kikiutils/eslint-config/commit/9112d7e))
- Upgrade deps ([c2c5c00](https://github.com/kikiutils/eslint-config/commit/c2c5c00))

### ✅ Tests

- Cover syntax-only composables and plain-object Nuxt configs ([5d0cd65](https://github.com/kikiutils/eslint-config/commit/5d0cd65))

### ❤️ Contributors

- Kiki-kanri

## v12.4.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v12.3.0...v12.4.0)

### 🚀 Enhancements

- **base:** Restrict direct `navigator.clipboard` write calls ([e187db3](https://github.com/kikiutils/eslint-config/commit/e187db3))

### 📖 Documentation

- **agents:** Rewrite maintenance principles as concise English bullets ([098eade](https://github.com/kikiutils/eslint-config/commit/098eade))

### 🏡 Chore

- **scripts:** Unify the shell script header ([8d787db](https://github.com/kikiutils/eslint-config/commit/8d787db))
- **pnpm:** Disable workspace skills ([338b8c9](https://github.com/kikiutils/eslint-config/commit/338b8c9))
- Upgrade deps ([abe9ea2](https://github.com/kikiutils/eslint-config/commit/abe9ea2))

### ❤️ Contributors

- Kiki-kanri

## v12.3.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v12.2.0...v12.3.0)

### 🚀 Enhancements

- Add no-wrapped-comment rule to join hand-wrapped line comments ([26cdfdd](https://github.com/kikiutils/eslint-config/commit/26cdfdd))

### ❤️ Contributors

- Kiki-kanri

## v12.2.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v12.1.0...v12.2.0)

### 🚀 Enhancements

- Add execa and lru-cache to e18e/ban-dependencies allowed list ([4613fed](https://github.com/kikiutils/eslint-config/commit/4613fed))

### 🏡 Chore

- Upgrade deps ([858a0a0](https://github.com/kikiutils/eslint-config/commit/858a0a0))

### ❤️ Contributors

- Kiki-kanri

## v12.1.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v12.0.5...v12.1.0)

### 🚀 Enhancements

- Allow setting tsconfigRootDir for type-aware configs ([b96a062](https://github.com/kikiutils/eslint-config/commit/b96a062))

### 🏡 Chore

- Update vscode settings ([aec3565](https://github.com/kikiutils/eslint-config/commit/aec3565))
- Update editorconfig ([0e1168c](https://github.com/kikiutils/eslint-config/commit/0e1168c))
- Upgrade deps ([fd655dd](https://github.com/kikiutils/eslint-config/commit/fd655dd))
- Update fam script ([205d65b](https://github.com/kikiutils/eslint-config/commit/205d65b))
- Upgrade deps ([d4deb0c](https://github.com/kikiutils/eslint-config/commit/d4deb0c))

### ❤️ Contributors

- Kiki-kanri

## v12.0.5

[compare changes](https://github.com/kikiutils/eslint-config/compare/v12.0.4...v12.0.5)

### 🔥 Performance

- **rules:** Avoid repeated token scans in layout rules ([c33200a](https://github.com/kikiutils/eslint-config/commit/c33200a))
- **rules:** Reuse date import fixes and short-circuit callback checks ([fed125e](https://github.com/kikiutils/eslint-config/commit/fed125e))
- **config:** Avoid copying dependency maps and flattening Vue rule entries ([02d6d62](https://github.com/kikiutils/eslint-config/commit/02d6d62))

### 💅 Refactors

- Tidy up `scripts/generate-package-exports.ts` ([81691a0](https://github.com/kikiutils/eslint-config/commit/81691a0))
- Simplify package export subpath handling ([3da4956](https://github.com/kikiutils/eslint-config/commit/3da4956))
- Clarify date autofix helpers and preset documentation ([707e5da](https://github.com/kikiutils/eslint-config/commit/707e5da))

### 🏡 Chore

- Upgrade deps ([b80ddb1](https://github.com/kikiutils/eslint-config/commit/b80ddb1))
- Update vitest config ([b3dbdb3](https://github.com/kikiutils/eslint-config/commit/b3dbdb3))
- Remove eslint `--concurrency=auto` args ([ca971d9](https://github.com/kikiutils/eslint-config/commit/ca971d9))

### ✅ Tests

- Strengthen autofix assertions and Nuxt config coverage ([36ce49e](https://github.com/kikiutils/eslint-config/commit/36ce49e))

### ❤️ Contributors

- Kiki-kanri

## v12.0.4

[compare changes](https://github.com/kikiutils/eslint-config/compare/v12.0.3...v12.0.4)

### 🩹 Fixes

- **vue:** Disable ts/no-unsafe-* rules in .vue files ([8eeba59](https://github.com/kikiutils/eslint-config/commit/8eeba59))

### ❤️ Contributors

- Kiki-kanri

## v12.0.3

[compare changes](https://github.com/kikiutils/eslint-config/compare/v12.0.2...v12.0.3)

### 🩹 Fixes

- Disable ts/no-meaningless-void-operator, whose fix breaks void promise executors ([16d22cb](https://github.com/kikiutils/eslint-config/commit/16d22cb))

### ❤️ Contributors

- Kiki-kanri

## v12.0.2

[compare changes](https://github.com/kikiutils/eslint-config/compare/v12.0.1...v12.0.2)

### 🩹 Fixes

- Count expectTypeOf and expect/assert helpers as test assertions ([9ba8151](https://github.com/kikiutils/eslint-config/commit/9ba8151))

### ❤️ Contributors

- Kiki-kanri

## v12.0.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v12.0.0...v12.0.1)

### 🩹 Fixes

- Type parsed JSON and exports callback without any in scripts ([eb7fc35](https://github.com/kikiutils/eslint-config/commit/eb7fc35))
- Drop noisy array callback and mock type rules ([39f02fd](https://github.com/kikiutils/eslint-config/commit/39f02fd))

### ❤️ Contributors

- Kiki-kanri

## v12.0.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v11.5.0...v12.0.0)

### 🚀 Enhancements

- Enable no-explicit-any and unsafe any type-aware rules ([b468828](https://github.com/kikiutils/eslint-config/commit/b468828))
- Remove max-len rules ([8551483](https://github.com/kikiutils/eslint-config/commit/8551483))
- Remove order-changing perfectionist sort rules for objects, maps and sets ([78d4aa4](https://github.com/kikiutils/eslint-config/commit/78d4aa4))
- Relax test title conventions and report mismatched JSDoc param names ([5388d93](https://github.com/kikiutils/eslint-config/commit/5388d93))
- Enable more strict type-aware rules and allow explicit any in tests ([a491ed5](https://github.com/kikiutils/eslint-config/commit/a491ed5))
- Enable vitest rules against silently passing tests ([a3b236f](https://github.com/kikiutils/eslint-config/commit/a3b236f))
- Enable more core and unicorn bug-catching rules ([0b29fb7](https://github.com/kikiutils/eslint-config/commit/0b29fb7))
- Require eslint directive descriptions and stop sorting enums ([8c56734](https://github.com/kikiutils/eslint-config/commit/8c56734))
- Compact test calls returned by it.for and describe.for ([b92b778](https://github.com/kikiutils/eslint-config/commit/b92b778))
- ⚠️  Share TypeScript overrides with Vue and apply antfu script rules to Vue files ([00b18d2](https://github.com/kikiutils/eslint-config/commit/00b18d2))
- ⚠️  Require typescript as a peer dependency ([c213767](https://github.com/kikiutils/eslint-config/commit/c213767))
- **nuxt:** Require useEventListener in components and composables ([82a6641](https://github.com/kikiutils/eslint-config/commit/82a6641))
- **nuxt:** Forbid module-level app state under SSR and catch indirect composables in head getters ([66238e5](https://github.com/kikiutils/eslint-config/commit/66238e5))
- Follow Vue's plain-object composable convention ([7194dab](https://github.com/kikiutils/eslint-config/commit/7194dab))
- Forbid fixed-time sleeps in test files ([8fd7935](https://github.com/kikiutils/eslint-config/commit/8fd7935))
- Forbid structuredClone in favor of es-toolkit cloneDeep ([db0bb6c](https://github.com/kikiutils/eslint-config/commit/db0bb6c))
- ⚠️  Add prefer-enhanced-date rule ([9856093](https://github.com/kikiutils/eslint-config/commit/9856093))

### 🔥 Performance

- Hoist comparison operators into a set in consistent-condition-layout ([6c68b8e](https://github.com/kikiutils/eslint-config/commit/6c68b8e))
- Hoist block statement types into a set in statement-padding ([8f4c9a3](https://github.com/kikiutils/eslint-config/commit/8f4c9a3))
- Avoid per-check array allocations in statement-padding and no-silent-catch ([a492210](https://github.com/kikiutils/eslint-config/commit/a492210))

### 🩹 Fixes

- Treat Promise subtypes and intersections as native in no-thenable-zod-refinement ([4288180](https://github.com/kikiutils/eslint-config/commit/4288180))

### 💅 Refactors

- Share the composable name pattern between rules ([affdaf3](https://github.com/kikiutils/eslint-config/commit/affdaf3))

### 📖 Documentation

- Update README ([f926201](https://github.com/kikiutils/eslint-config/commit/f926201))
- Update README ([74ca8af](https://github.com/kikiutils/eslint-config/commit/74ca8af))
- Restructure README template ([225cd69](https://github.com/kikiutils/eslint-config/commit/225cd69))
- Condense AGENTS.md maintenance principles ([ad85888](https://github.com/kikiutils/eslint-config/commit/ad85888))
- Update readme ([c29cba5](https://github.com/kikiutils/eslint-config/commit/c29cba5))
- Drop restating comment on isTestCall ([52c6328](https://github.com/kikiutils/eslint-config/commit/52c6328))
- Fill in README ([ea71733](https://github.com/kikiutils/eslint-config/commit/ea71733))
- Drop codecov token from README badge template ([09df1e6](https://github.com/kikiutils/eslint-config/commit/09df1e6))

### 🏡 Chore

- Upgrade deps ([0a2d997](https://github.com/kikiutils/eslint-config/commit/0a2d997))
- Forbid devDependency imports in published files ([8a236af](https://github.com/kikiutils/eslint-config/commit/8a236af))
- Update package description ([28e524d](https://github.com/kikiutils/eslint-config/commit/28e524d))

### ✅ Tests

- Move shared helpers into tests/utils ([8961235](https://github.com/kikiutils/eslint-config/commit/8961235))
- Move config factory tests into tests/configs ([b8d1839](https://github.com/kikiutils/eslint-config/commit/b8d1839))
- Move rule tests into tests/rules ([6c88fe6](https://github.com/kikiutils/eslint-config/commit/6c88fe6))
- Drop redundant nuxt and head getter cases ([d17cd8a](https://github.com/kikiutils/eslint-config/commit/d17cd8a))
- Restore spies and unstub envs and globals between tests ([f9b38cc](https://github.com/kikiutils/eslint-config/commit/f9b38cc))
- Rely on restoreMocks for the process.cwd spy ([dbe4797](https://github.com/kikiutils/eslint-config/commit/dbe4797))

#### ⚠️ Breaking Changes

- ⚠️  Share TypeScript overrides with Vue and apply antfu script rules to Vue files ([00b18d2](https://github.com/kikiutils/eslint-config/commit/00b18d2))
- ⚠️  Require typescript as a peer dependency ([c213767](https://github.com/kikiutils/eslint-config/commit/c213767))
- ⚠️  Add prefer-enhanced-date rule ([9856093](https://github.com/kikiutils/eslint-config/commit/9856093))

### ❤️ Contributors

- Kiki-kanri

## v11.5.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v11.4.0...v11.5.0)

### 🚀 Enhancements

- Allow single-line JSDoc blocks and partial parameter docs ([c55f002](https://github.com/kikiutils/eslint-config/commit/c55f002))

### 📦 Build

- Require Node.js 24.15.0 and target ES2025 ([5563821](https://github.com/kikiutils/eslint-config/commit/5563821))

### 🏡 Chore

- Upgrade deps ([f9fc341](https://github.com/kikiutils/eslint-config/commit/f9fc341))
- Exclude `@kikiutils/tsconfigs` from the minimum release age ([1c89d62](https://github.com/kikiutils/eslint-config/commit/1c89d62))
- Upgrade deps ([1bd966c](https://github.com/kikiutils/eslint-config/commit/1bd966c))

### ❤️ Contributors

- Kiki-kanri

## v11.4.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v11.3.0...v11.4.0)

### 🚀 Enhancements

- Accept a comment before the callback in no-silent-catch ([bb19df5](https://github.com/kikiutils/eslint-config/commit/bb19df5))
- Report Zod refinements returning non-Promise thenables ([ca3f2eb](https://github.com/kikiutils/eslint-config/commit/ca3f2eb))

### 🩹 Fixes

- Disable ts/no-meaningless-void-operator ([902453b](https://github.com/kikiutils/eslint-config/commit/902453b))

### 🏡 Chore

- Require a clean working tree for release ([3a64221](https://github.com/kikiutils/eslint-config/commit/3a64221))

### ❤️ Contributors

- Kiki-kanri

## v11.3.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v11.2.1...v11.3.0)

### 🚀 Enhancements

- Add comment-indent and no-silent-catch rules ([01bd366](https://github.com/kikiutils/eslint-config/commit/01bd366))
- Enable additional typed, unicorn and vue rules ([5025bd3](https://github.com/kikiutils/eslint-config/commit/5025bd3))
- Add nuxt preset ([d3a7850](https://github.com/kikiutils/eslint-config/commit/d3a7850))
- **nuxt:** Restrict handwritten og and twitter meta when nuxt-seo-utils is installed ([66bdfee](https://github.com/kikiutils/eslint-config/commit/66bdfee))
- **nuxt:** Forbid html lang in pages ([ef22cd7](https://github.com/kikiutils/eslint-config/commit/ef22cd7))
- **nuxt:** Require nuxt/server for server helpers it provides ([4da5c66](https://github.com/kikiutils/eslint-config/commit/4da5c66))
- **nuxt:** Require an HTTP method suffix on Nitro route files ([d9bc345](https://github.com/kikiutils/eslint-config/commit/d9bc345))

### 🩹 Fixes

- Skip async autofix for promise-like returns with extra members ([6622bf9](https://github.com/kikiutils/eslint-config/commit/6622bf9))

### 💅 Refactors

- Register scoped restriction rules instead of overriding core rules ([4539648](https://github.com/kikiutils/eslint-config/commit/4539648))
- Split internals into configs and rules directories ([1847dcf](https://github.com/kikiutils/eslint-config/commit/1847dcf))

### 📖 Documentation

- Update AGENTS.md ([58a68fc](https://github.com/kikiutils/eslint-config/commit/58a68fc))

### 🏡 Chore

- Enable eslint cache and concurrency in lint scripts ([4398cae](https://github.com/kikiutils/eslint-config/commit/4398cae))
- Upgrade deps ([9a04cc8](https://github.com/kikiutils/eslint-config/commit/9a04cc8))
- Upgrade deps ([ba35efe](https://github.com/kikiutils/eslint-config/commit/ba35efe))

### 🤖 CI

- Rewrite test and coverage workflow ([c74a01e](https://github.com/kikiutils/eslint-config/commit/c74a01e))

### ❤️ Contributors

- Kiki-kanri

## v11.2.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v11.2.0...v11.2.1)

### 🏡 Chore

- Upgrade deps ([d40d009](https://github.com/kikiutils/eslint-config/commit/d40d009))

### ❤️ Contributors

- Kiki-kanri

## v11.2.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v11.1.0...v11.2.0)

### 🚀 Enhancements

- Restrict swallowed errors, AxiosError instanceof, private imports and setup redirects ([e229b93](https://github.com/kikiutils/eslint-config/commit/e229b93))

### 🏡 Chore

- Upgrade deps ([d587f7f](https://github.com/kikiutils/eslint-config/commit/d587f7f))

### ❤️ Contributors

- Kiki-kanri

## v11.1.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v11.0.1...v11.1.0)

### 🚀 Enhancements

- **base:** Ignore Serena project files ([bc6f429](https://github.com/kikiutils/eslint-config/commit/bc6f429))

### 💅 Refactors

- **scripts:** Rename peer dependency metadata updater to sync ([cc094ef](https://github.com/kikiutils/eslint-config/commit/cc094ef))

### 📦 Build

- Generate scoped wildcard package exports from entries ([051558a](https://github.com/kikiutils/eslint-config/commit/051558a))

### 🏡 Chore

- Update ignore files ([aceb847](https://github.com/kikiutils/eslint-config/commit/aceb847))
- Upgrade deps ([509084a](https://github.com/kikiutils/eslint-config/commit/509084a))

### ❤️ Contributors

- Kiki-kanri

## v11.0.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v11.0.0...v11.0.1)

### 🏡 Chore

- Lint code ([ee81f39](https://github.com/kikiutils/eslint-config/commit/ee81f39))
- Upgrade deps ([32e7e9d](https://github.com/kikiutils/eslint-config/commit/32e7e9d))

### ❤️ Contributors

- Kiki-kanri

## v11.0.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v10.2.1...v11.0.0)

### 🚀 Enhancements

- ⚠️  Enable selected type-fest and ts-extras rules ([430468f](https://github.com/kikiutils/eslint-config/commit/430468f))

### 🏡 Chore

- Upgrade deps ([5f65164](https://github.com/kikiutils/eslint-config/commit/5f65164))
- Lint code ([41b2a64](https://github.com/kikiutils/eslint-config/commit/41b2a64))

#### ⚠️ Breaking Changes

- ⚠️  Enable selected type-fest and ts-extras rules ([430468f](https://github.com/kikiutils/eslint-config/commit/430468f))

### ❤️ Contributors

- Kiki-kanri

## v10.2.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v10.2.0...v10.2.1)

### 🩹 Fixes

- Enforce LF line endings in shared config ([53b87b3](https://github.com/kikiutils/eslint-config/commit/53b87b3))

### 🏡 Chore

- Upgrade deps ([9b4ff78](https://github.com/kikiutils/eslint-config/commit/9b4ff78))

### ❤️ Contributors

- Kiki-kanri

## v10.2.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v10.1.1...v10.2.0)

### 🚀 Enhancements

- Enforce consistent async promise handling ([6895359](https://github.com/kikiutils/eslint-config/commit/6895359))

### ❤️ Contributors

- Kiki-kanri

## v10.1.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v10.1.0...v10.1.1)

### 🩹 Fixes

- Allow SafePromise from @kikiutils/shared to float ([1763323](https://github.com/kikiutils/eslint-config/commit/1763323))

### 🏡 Chore

- Lint code ([1c5c42d](https://github.com/kikiutils/eslint-config/commit/1c5c42d))

### ❤️ Contributors

- Kiki-kanri

## v10.1.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v10.0.0...v10.1.0)

### 🚀 Enhancements

- Enforce test conventions and relax string line limits ([17ab2a4](https://github.com/kikiutils/eslint-config/commit/17ab2a4))
- Standardize documentation profiles and test conventions ([e7c23c3](https://github.com/kikiutils/eslint-config/commit/e7c23c3))

### 🩹 Fixes

- Preserve suite title casing and allow typed lint startup time ([6199dff](https://github.com/kikiutils/eslint-config/commit/6199dff))

### 🏡 Chore

- Upgrade deps ([096010e](https://github.com/kikiutils/eslint-config/commit/096010e))

### ❤️ Contributors

- Kiki-kanri

## v10.0.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v9.3.2...v10.0.0)

### 🚀 Enhancements

- Enforce compact test call layouts ([23cc5f6](https://github.com/kikiutils/eslint-config/commit/23cc5f6))
- ⚠️  Enable type-aware linting and strengthen correctness checks ([b7d2445](https://github.com/kikiutils/eslint-config/commit/b7d2445))
- Enforce simple array type syntax in TypeScript and Vue ([4c285a3](https://github.com/kikiutils/eslint-config/commit/4c285a3))

### 🩹 Fixes

- Make statement padding structural and comment-safe ([35e9f6d](https://github.com/kikiutils/eslint-config/commit/35e9f6d))
- Preserve ordered VS Code arrays and tighten lint defaults ([cf9ce8a](https://github.com/kikiutils/eslint-config/commit/cf9ce8a))

### 💅 Refactors

- Simplify parameter layout rule visitors ([7008499](https://github.com/kikiutils/eslint-config/commit/7008499))
- Reuse shared heritage clause sorting options ([b47b88c](https://github.com/kikiutils/eslint-config/commit/b47b88c))
- ⚠️  Unify lint configuration scopes and simplify tests ([ca76744](https://github.com/kikiutils/eslint-config/commit/ca76744))

### 📖 Documentation

- Define personal-project scope and maintenance priorities ([d3313ee](https://github.com/kikiutils/eslint-config/commit/d3313ee))

### 📦 Build

- Simplify tsdown configuration and add type validation ([5ba0dcb](https://github.com/kikiutils/eslint-config/commit/5ba0dcb))

### 🏡 Chore

- Update pnpm config ([17fefba](https://github.com/kikiutils/eslint-config/commit/17fefba))
- Refine template export exclusions and script entrypoint ([4ffddaa](https://github.com/kikiutils/eslint-config/commit/4ffddaa))
- Declare explicit package exports ([a323368](https://github.com/kikiutils/eslint-config/commit/a323368))
- Upgrade deps ([4b72930](https://github.com/kikiutils/eslint-config/commit/4b72930))

### ✅ Tests

- Standardize rule test structure and fixtures ([0996a5f](https://github.com/kikiutils/eslint-config/commit/0996a5f))
- Align rule filter callback parameter names ([9edab71](https://github.com/kikiutils/eslint-config/commit/9edab71))
- Remove redundant config assertions and consolidate coverage ([32b8f46](https://github.com/kikiutils/eslint-config/commit/32b8f46))

### 🎨 Styles

- Keep the VS Code array path pattern on one line ([142bcf0](https://github.com/kikiutils/eslint-config/commit/142bcf0))

#### ⚠️ Breaking Changes

- ⚠️  Enable type-aware linting and strengthen correctness checks ([b7d2445](https://github.com/kikiutils/eslint-config/commit/b7d2445))
- ⚠️  Unify lint configuration scopes and simplify tests ([ca76744](https://github.com/kikiutils/eslint-config/commit/ca76744))

### ❤️ Contributors

- Kiki-kanri

## v9.3.2

[compare changes](https://github.com/kikiutils/eslint-config/compare/v9.3.1...v9.3.2)

### 💅 Refactors

- Rename internals directory to _internals ([7159720](https://github.com/kikiutils/eslint-config/commit/7159720))
- Bundle lint configuration dependencies ([335f801](https://github.com/kikiutils/eslint-config/commit/335f801))

### 📦 Build

- Pin TypeScript override and organize maintenance scripts ([b878c55](https://github.com/kikiutils/eslint-config/commit/b878c55))

### 🏡 Chore

- Update `minimumReleaseAgeExcludes` ([362ebd7](https://github.com/kikiutils/eslint-config/commit/362ebd7))

### ❤️ Contributors

- Kiki-kanri

## v9.3.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v9.3.0...v9.3.1)

### 🩹 Fixes

- **deps:** Pin TypeScript ESLint plugin to avoid false positives ([eadca5a](https://github.com/kikiutils/eslint-config/commit/eadca5a))
- Disable conflicting antfu reasonable-newline rule ([2190a62](https://github.com/kikiutils/eslint-config/commit/2190a62))

### 🏡 Chore

- Update `modify-files-permissions.sh` ([e5d2bee](https://github.com/kikiutils/eslint-config/commit/e5d2bee))
- Update `pnpm-workspace.yaml` ([307ba57](https://github.com/kikiutils/eslint-config/commit/307ba57))
- Remove `@typescript-eslint/eslint-plugin` from `overrides` ([9a7922a](https://github.com/kikiutils/eslint-config/commit/9a7922a))
- Upgrade deps ([91952ad](https://github.com/kikiutils/eslint-config/commit/91952ad))

### ❤️ Contributors

- Kiki-kanri

## v9.3.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v9.2.1...v9.3.0)

### 🚀 Enhancements

- Enforce consistent parameter layouts ([dc3849a](https://github.com/kikiutils/eslint-config/commit/dc3849a))
- Enforce consistent condition layouts ([2ba3a94](https://github.com/kikiutils/eslint-config/commit/2ba3a94))
- Enforce compact iteration headers ([cdbae8a](https://github.com/kikiutils/eslint-config/commit/cdbae8a))
- Enforce padding between complete statements ([0779ee1](https://github.com/kikiutils/eslint-config/commit/0779ee1))
- Enforce arrow expression bodies where appropriate ([eef4919](https://github.com/kikiutils/eslint-config/commit/eef4919))

### 🩹 Fixes

- Preserve intentional single-parameter line breaks ([aeb09d3](https://github.com/kikiutils/eslint-config/commit/aeb09d3))
- Expand multiline parameter lists and exempt test calls ([163819c](https://github.com/kikiutils/eslint-config/commit/163819c))

### 🏡 Chore

- Update `pnpm-workspace.yaml` ([fe5e43f](https://github.com/kikiutils/eslint-config/commit/fe5e43f))
- Update `pnpm-workspace.yaml` ([5f000dd](https://github.com/kikiutils/eslint-config/commit/5f000dd))
- Upgrade deps ([4f0b8da](https://github.com/kikiutils/eslint-config/commit/4f0b8da))
- Update `.gitignore` ([87bd40c](https://github.com/kikiutils/eslint-config/commit/87bd40c))
- Update ignore files ([d91f81e](https://github.com/kikiutils/eslint-config/commit/d91f81e))

### ❤️ Contributors

- Kiki-kanri

## v9.2.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v9.2.0...v9.2.1)

### 🏡 Chore

- Ignore local AI tooling artifacts ([7cf272b](https://github.com/kikiutils/eslint-config/commit/7cf272b))
- Update `modify-files-permissions.sh` ([c56f31f](https://github.com/kikiutils/eslint-config/commit/c56f31f))
- Update `modify-files-permissions.sh` ([249c4c8](https://github.com/kikiutils/eslint-config/commit/249c4c8))
- Update `modify-files-permissions.sh` ([4c193c3](https://github.com/kikiutils/eslint-config/commit/4c193c3))
- Update `.gitignore` ([5d5bbc5](https://github.com/kikiutils/eslint-config/commit/5d5bbc5))
- Upgrade deps ([e983174](https://github.com/kikiutils/eslint-config/commit/e983174))
- Update `pnpm-workspace.yaml` ([341c673](https://github.com/kikiutils/eslint-config/commit/341c673))
- Add `pnpm-workspace.yaml` ([bcd3c17](https://github.com/kikiutils/eslint-config/commit/bcd3c17))

### ❤️ Contributors

- Kiki-kanri

## v9.2.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v9.1.3...v9.2.0)

### 🚀 Enhancements

- **vue:** Enable class hex color case rule ([fc5703e](https://github.com/kikiutils/eslint-config/commit/fc5703e))

### 🏡 Chore

- Add `.omx/` to `.gitignore` ([a9a8cfa](https://github.com/kikiutils/eslint-config/commit/a9a8cfa))
- Move `@antfu/eslint-config` to `peerDependencies` ([20f3247](https://github.com/kikiutils/eslint-config/commit/20f3247))
- Update scripts ([723523c](https://github.com/kikiutils/eslint-config/commit/723523c))

### ✅ Tests

- Add config factory unit tests ([dd391d7](https://github.com/kikiutils/eslint-config/commit/dd391d7))

### ❤️ Contributors

- Kiki-kanri

## v9.1.3

[compare changes](https://github.com/kikiutils/eslint-config/compare/v9.1.2...v9.1.3)

### 🏡 Chore

- Add `.gitattributes` ([4645112](https://github.com/kikiutils/eslint-config/commit/4645112))
- Upgrade deps ([b190ae6](https://github.com/kikiutils/eslint-config/commit/b190ae6))
- Remove pnpm config from package.json ([e0736b1](https://github.com/kikiutils/eslint-config/commit/e0736b1))
- Tidy up deps list ([a6db657](https://github.com/kikiutils/eslint-config/commit/a6db657))

### 🤖 CI

- Update node versions ([8f4edfd](https://github.com/kikiutils/eslint-config/commit/8f4edfd))

### ❤️ Contributors

- Kiki-kanri

## v9.1.2

[compare changes](https://github.com/kikiutils/eslint-config/compare/v9.1.1...v9.1.2)

### 🩹 Fixes

- Update `@kikiutils/vue/attributes-order` rule ([ccad752](https://github.com/kikiutils/eslint-config/commit/ccad752))

### ❤️ Contributors

- Kiki-kanri

## v9.1.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v9.1.0...v9.1.1)

### 🏡 Chore

- Upgrade deps ([db567da](https://github.com/kikiutils/eslint-config/commit/db567da))

### ❤️ Contributors

- Kiki-kanri

## v9.1.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v9.0.1...v9.1.0)

### 🚀 Enhancements

- Add `@kikiutils/eslint-plugin-vue` and update vue `attributes-order` related rule ([42e08f3](https://github.com/kikiutils/eslint-config/commit/42e08f3))

### 🏡 Chore

- Upgrade deps ([1d46c4c](https://github.com/kikiutils/eslint-config/commit/1d46c4c))

### ❤️ Contributors

- Kiki-kanri

## v9.0.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v9.0.0...v9.0.1)

### 🏡 Chore

- Update `vue/attributes-order` rule ([a0f1a40](https://github.com/kikiutils/eslint-config/commit/a0f1a40))

### ❤️ Contributors

- Kiki-kanri

## v9.0.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v8.0.0...v9.0.0)

### 🏡 Chore

- Upgrade deps ([98a3fef](https://github.com/kikiutils/eslint-config/commit/98a3fef))
- ⚠️  Remove `@kikiutils/eslint-plugin-vue` and related rules ([cf404a2](https://github.com/kikiutils/eslint-config/commit/cf404a2))

#### ⚠️ Breaking Changes

- ⚠️  Remove `@kikiutils/eslint-plugin-vue` and related rules ([cf404a2](https://github.com/kikiutils/eslint-config/commit/cf404a2))

### ❤️ Contributors

- Kiki-kanri

## v8.0.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v7.0.3...v8.0.0)

### 💅 Refactors

- ⚠️  Remove `eslint-plugin-tailwindcss` and migrate to `eslint-plugin-better-tailwindcss` ([68537d8](https://github.com/kikiutils/eslint-config/commit/68537d8))

### 🏡 Chore

- Upgrade deps ([c61eae5](https://github.com/kikiutils/eslint-config/commit/c61eae5))

#### ⚠️ Breaking Changes

- ⚠️  Remove `eslint-plugin-tailwindcss` and migrate to `eslint-plugin-better-tailwindcss` ([68537d8](https://github.com/kikiutils/eslint-config/commit/68537d8))

### ❤️ Contributors

- Kiki-kanri

## v7.0.3

[compare changes](https://github.com/kikiutils/eslint-config/compare/v7.0.2...v7.0.3)

### 🏡 Chore

- Upgrade deps ([f3deede](https://github.com/kikiutils/eslint-config/commit/f3deede))
- Remove unused `@ts-expect-error` comment ([c5d3e52](https://github.com/kikiutils/eslint-config/commit/c5d3e52))

### ❤️ Contributors

- Kiki-kanri

## v7.0.2

[compare changes](https://github.com/kikiutils/eslint-config/compare/v7.0.1...v7.0.2)

### 🩹 Fixes

- Resolve Vue rules being overwritten ([beb2733](https://github.com/kikiutils/eslint-config/commit/beb2733))

### ❤️ Contributors

- Kiki-kanri

## v7.0.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v7.0.0...v7.0.1)

### 🏡 Chore

- Update deps and configs ([6082b0e](https://github.com/kikiutils/eslint-config/commit/6082b0e))
- Add `rimraf` to `e18e/ban-dependencies` allowed list ([93eb6aa](https://github.com/kikiutils/eslint-config/commit/93eb6aa))

### ❤️ Contributors

- Kiki-kanri

## v7.0.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v6.0.0...v7.0.0)

### 💅 Refactors

- ⚠️  Merge `createVsCodeJsonConfigs` into `createBaseConfigs` and split base configs rules files exts ([8f1d2bc](https://github.com/kikiutils/eslint-config/commit/8f1d2bc))

### 🏡 Chore

- Update eslint config ([77a5f00](https://github.com/kikiutils/eslint-config/commit/77a5f00))
- Update deps ([d63a322](https://github.com/kikiutils/eslint-config/commit/d63a322))
- Update deps, tsdown config and package scripts ([5ada952](https://github.com/kikiutils/eslint-config/commit/5ada952))
- Update base rules ([e194363](https://github.com/kikiutils/eslint-config/commit/e194363))
- Update deps and configs ([cbdef5f](https://github.com/kikiutils/eslint-config/commit/cbdef5f))

#### ⚠️ Breaking Changes

- ⚠️  Merge `createVsCodeJsonConfigs` into `createBaseConfigs` and split base configs rules files exts ([8f1d2bc](https://github.com/kikiutils/eslint-config/commit/8f1d2bc))

### ❤️ Contributors

- Kiki-kanri

## v6.0.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v5.0.4...v6.0.0)

### 🩹 Fixes

- Adjust `customExports` order in `tsdown.config` to move wildcard (`*`) exports to the end ([0b3f357](https://github.com/kikiutils/eslint-config/commit/0b3f357))

### 💅 Refactors

- ⚠️  Split vscode json rules to single file ([cadff8e](https://github.com/kikiutils/eslint-config/commit/cadff8e))

### 🏡 Chore

- Update vscode settings ([7b2f6f9](https://github.com/kikiutils/eslint-config/commit/7b2f6f9))
- Upgrade deps ([3e8c7d4](https://github.com/kikiutils/eslint-config/commit/3e8c7d4))
- Update eslint config ([9d2d735](https://github.com/kikiutils/eslint-config/commit/9d2d735))
- Remove unused `@ts-expect-error` comment ([80932e1](https://github.com/kikiutils/eslint-config/commit/80932e1))

#### ⚠️ Breaking Changes

- ⚠️  Split vscode json rules to single file ([cadff8e](https://github.com/kikiutils/eslint-config/commit/cadff8e))

### ❤️ Contributors

- Kiki-kanri

## v5.0.4

[compare changes](https://github.com/kikiutils/eslint-config/compare/v5.0.3...v5.0.4)

### 🏡 Chore

- Update deps and `peerDependencies` ([d0e3854](https://github.com/kikiutils/eslint-config/commit/d0e3854))

### ❤️ Contributors

- Kiki-kanri

## v5.0.3

[compare changes](https://github.com/kikiutils/eslint-config/compare/v5.0.2...v5.0.3)

### 🩹 Fixes

- Scope `node/prefer-global/process` rule to exclude `.vue` files ([60de977](https://github.com/kikiutils/eslint-config/commit/60de977))

### 🏡 Chore

- Upgrade deps ([cea0818](https://github.com/kikiutils/eslint-config/commit/cea0818))

### ❤️ Contributors

- Kiki-kanri

## v5.0.2

[compare changes](https://github.com/kikiutils/eslint-config/compare/v5.0.1...v5.0.2)

### 🏡 Chore

- Update `perfectionist/sort-enums` rule config ([a4b2658](https://github.com/kikiutils/eslint-config/commit/a4b2658))

### ❤️ Contributors

- Kiki-kanri

## v5.0.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v5.0.0...v5.0.1)

### 🏡 Chore

- Update eslint config ([e75c3d7](https://github.com/kikiutils/eslint-config/commit/e75c3d7))
- Upgrade deps ([4adb44d](https://github.com/kikiutils/eslint-config/commit/4adb44d))
- Update deps ([912e07e](https://github.com/kikiutils/eslint-config/commit/912e07e))
- Upgrade deps ([cba24ab](https://github.com/kikiutils/eslint-config/commit/cba24ab))
- Update `perfectionist/sort-imports` rule groups config ([f9e8e6f](https://github.com/kikiutils/eslint-config/commit/f9e8e6f))

### ❤️ Contributors

- Kiki-kanri

## v5.0.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v4.0.1...v5.0.0)

### 💅 Refactors

- ⚠️  Split original create configs into multiple groups (base, vue, style) and separate files, make some dependencies optional ([6922fa6](https://github.com/kikiutils/eslint-config/commit/6922fa6))

### 🏡 Chore

- Update tsdown config ([59407a9](https://github.com/kikiutils/eslint-config/commit/59407a9))
- Disable tsdown `fixedExtension` config ([9039405](https://github.com/kikiutils/eslint-config/commit/9039405))
- Upgrade deps ([bdbdfd9](https://github.com/kikiutils/eslint-config/commit/bdbdfd9))

#### ⚠️ Breaking Changes

- ⚠️  Split original create configs into multiple groups (base, vue, style) and separate files, make some dependencies optional ([6922fa6](https://github.com/kikiutils/eslint-config/commit/6922fa6))

### ❤️ Contributors

- Kiki-kanri

## v4.0.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v4.0.0...v4.0.1)

### 💅 Refactors

- Rename func parameters in `arr.map` and similar methods to `item` for consistency ([c5768ac](https://github.com/kikiutils/eslint-config/commit/c5768ac))
- Tidy up code ([1a92f2c](https://github.com/kikiutils/eslint-config/commit/1a92f2c))

### 🏡 Chore

- Upgrade devDependencies ([aca04e8](https://github.com/kikiutils/eslint-config/commit/aca04e8))
- Replace `@kikiutils/changelogen` with `changelogen` ([8d1d648](https://github.com/kikiutils/eslint-config/commit/8d1d648))
- Update script ([44312fb](https://github.com/kikiutils/eslint-config/commit/44312fb))
- Update `pnpm.onlyBuiltDependencies` ([9788a78](https://github.com/kikiutils/eslint-config/commit/9788a78))
- Upgrade dependencies ([dd22498](https://github.com/kikiutils/eslint-config/commit/dd22498))

### 🤖 CI

- Update config file ([cfba23c](https://github.com/kikiutils/eslint-config/commit/cfba23c))

### ❤️ Contributors

- Kiki-kanri

## v4.0.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v3.0.1...v4.0.0)

### 🚀 Enhancements

- Add `update-peer-dependencies-meta.ts` ([643c006](https://github.com/kikiutils/eslint-config/commit/643c006))

### 🩹 Fixes

- Resolve alias configuration error in tsdown setup ([656e2e0](https://github.com/kikiutils/eslint-config/commit/656e2e0))
- Add missing -b flag to typecheck command ([cf0c795](https://github.com/kikiutils/eslint-config/commit/cf0c795))
- Remove custom exports configuration from tsdown ([efb18bc](https://github.com/kikiutils/eslint-config/commit/efb18bc))
- Remove tsdown `remove-types-js` plugin ([6922c2f](https://github.com/kikiutils/eslint-config/commit/6922c2f))
- Remove tsdown remove-types-js plugin and custom exports configuration ([735a3a9](https://github.com/kikiutils/eslint-config/commit/735a3a9))
- Ensure tsdown `customExports` returns after deleting keys containing internals ([7324bab](https://github.com/kikiutils/eslint-config/commit/7324bab))
- Resolve types error ([5461f6b](https://github.com/kikiutils/eslint-config/commit/5461f6b))

### 📖 Documentation

- Update README ([63ba464](https://github.com/kikiutils/eslint-config/commit/63ba464))

### 📦 Build

- Clean up js files under `dist/types` after tsdown build and update exports config ([2affd31](https://github.com/kikiutils/eslint-config/commit/2affd31))
- Clean up js files under `dist/types` after tsdown build and update exports config ([299e647](https://github.com/kikiutils/eslint-config/commit/299e647))
- Clean up js files under `dist/types` after tsdown build and update exports config ([6fa1d2b](https://github.com/kikiutils/eslint-config/commit/6fa1d2b))
- Update tsdown config to treat all dependencies as external ([f5e4f7a](https://github.com/kikiutils/eslint-config/commit/f5e4f7a))
- Update tsdown customExports to remove entries with keys containing "internals" ([59b1622](https://github.com/kikiutils/eslint-config/commit/59b1622))
- Update tsdown entry ([2e67d6b](https://github.com/kikiutils/eslint-config/commit/2e67d6b))
- Set tsdown external from package.json instead of using wildcard * ([7dc5f28](https://github.com/kikiutils/eslint-config/commit/7dc5f28))
- Update `customExports` rules to enable IDE import hints for package usage ([e4111c0](https://github.com/kikiutils/eslint-config/commit/e4111c0))
- Update `customExports` rules to enable IDE import hints for package usage ([fa88888](https://github.com/kikiutils/eslint-config/commit/fa88888))

### 🏡 Chore

- Update all scripts ([fa5e797](https://github.com/kikiutils/eslint-config/commit/fa5e797))
- Set minimum supported version to 22.12.0 ([76e8cc1](https://github.com/kikiutils/eslint-config/commit/76e8cc1))
- Remove alias config ([e353604](https://github.com/kikiutils/eslint-config/commit/e353604))
- Change `update-peer-dependencies-meta.ts` to non-executable permission file ([62a7690](https://github.com/kikiutils/eslint-config/commit/62a7690))
- Update base tsconfig ([26f4158](https://github.com/kikiutils/eslint-config/commit/26f4158))
- Add `.editorconfig` ([11056ce](https://github.com/kikiutils/eslint-config/commit/11056ce))
- ⚠️ Downgrade eslint-plugin-tailwindcss to v3 ([8c0b695](https://github.com/kikiutils/eslint-config/commit/8c0b695))

#### ⚠️ Breaking Changes

- ⚠️ Downgrade eslint-plugin-tailwindcss to v3 ([8c0b695](https://github.com/kikiutils/eslint-config/commit/8c0b695))

### ❤️ Contributors

- kiki-kanri

## v3.0.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v3.0.0...v3.0.1)

### 💅 Refactors

- Remove unnecessary code ([bf56f37](https://github.com/kikiutils/eslint-config/commit/bf56f37))

### 🏡 Chore

- Update tsdown entry ([9cbb6bb](https://github.com/kikiutils/eslint-config/commit/9cbb6bb))
- Disable `isolatedDeclarations` ([85f066e](https://github.com/kikiutils/eslint-config/commit/85f066e))
- Update eslint config ([09d584b](https://github.com/kikiutils/eslint-config/commit/09d584b))

### ❤️ Contributors

- kiki-kanri

## v3.0.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v2.1.1...v3.0.0)

### 💅 Refactors

- **tsconfig:** Separate references so src and tests use different settings ([df472e2](https://github.com/kikiutils/eslint-config/commit/df472e2))

### 📦 Build

- ⚠️ Switch builder to tsdown and convert package to pure ESM ([d307be4](https://github.com/kikiutils/eslint-config/commit/d307be4))

### 🏡 Chore

- **ci:** Remove pnpm cache configure in workflow ([abc0801](https://github.com/kikiutils/eslint-config/commit/abc0801))
- ⚠️ Drop support for Node.js 20, set minimum supported version to 22 ([3319820](https://github.com/kikiutils/eslint-config/commit/3319820))
- Upgrade devDependencies ([57244a0](https://github.com/kikiutils/eslint-config/commit/57244a0))
- Set tsdown alias and tsconfig paths ([be49779](https://github.com/kikiutils/eslint-config/commit/be49779))
- Update tsdown config ([fc9e7cb](https://github.com/kikiutils/eslint-config/commit/fc9e7cb))
- Add `tsconfig.base.json` ([f6ba6dd](https://github.com/kikiutils/eslint-config/commit/f6ba6dd))
- Update dependencies ([1da643f](https://github.com/kikiutils/eslint-config/commit/1da643f))
- Set `peerDependencies` and meta ([007f887](https://github.com/kikiutils/eslint-config/commit/007f887))
- Update eslint config ([66346eb](https://github.com/kikiutils/eslint-config/commit/66346eb))
- Update eslint config ([99cd82e](https://github.com/kikiutils/eslint-config/commit/99cd82e))

### ✅ Tests

- Fix vitest config to correctly load tsconfig and aliases ([0522f79](https://github.com/kikiutils/eslint-config/commit/0522f79))

#### ⚠️ Breaking Changes

- ⚠️ Switch builder to tsdown and convert package to pure ESM ([d307be4](https://github.com/kikiutils/eslint-config/commit/d307be4))
- ⚠️ Drop support for Node.js 20, set minimum supported version to 22 ([3319820](https://github.com/kikiutils/eslint-config/commit/3319820))

### ❤️ Contributors

- kiki-kanri

## v2.1.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v2.1.0...v2.1.1)

### 🏡 Chore

- **ci:** Configure pnpm cache in workflow ([79e2264](https://github.com/kikiutils/eslint-config/commit/79e2264))
- Upgrade tailwindcss dependencies to v4 beta ([1ea40ef](https://github.com/kikiutils/eslint-config/commit/1ea40ef))

### ❤️ Contributors

- kiki-kanri

## v2.1.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v2.0.0...v2.1.0)

### 🚀 Enhancements

- Add tsx support ([7c601d0](https://github.com/kikiutils/eslint-config/commit/7c601d0))

### 🏡 Chore

- Bump tsconfig target to es2023 ([b9185b7](https://github.com/kikiutils/eslint-config/commit/b9185b7))
- Update `.gitignore` ([1465997](https://github.com/kikiutils/eslint-config/commit/1465997))
- Update dependencies ([d2897e2](https://github.com/kikiutils/eslint-config/commit/d2897e2))

### ❤️ Contributors

- kiki-kanri

## v2.0.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v1.2.7...v2.0.0)

### 🏡 Chore

- Update dependencies and modify scripts ([374cc56](https://github.com/kikiutils/eslint-config/commit/374cc56))
- ⚠️ Drop support for Node.js 18.12.1, set minimum supported version to 20 ([32c6ad3](https://github.com/kikiutils/eslint-config/commit/32c6ad3))

### ✅ Tests

- Change vitest config file to mjs ([5c3bc1f](https://github.com/kikiutils/eslint-config/commit/5c3bc1f))

#### ⚠️ Breaking Changes

- ⚠️ Drop support for Node.js 18.12.1, set minimum supported version to 20 ([32c6ad3](https://github.com/kikiutils/eslint-config/commit/32c6ad3))

### ❤️ Contributors

- kiki-kanri

## v1.2.7

[compare changes](https://github.com/kikiutils/eslint-config/compare/v1.2.6...v1.2.7)

### 🏡 Chore

- Update `style/operator-linebreak` rule ([0a8f2ff](https://github.com/kikiutils/eslint-config/commit/0a8f2ff))

### ❤️ Contributors

- kiki-kanri

## v1.2.6

[compare changes](https://github.com/kikiutils/eslint-config/compare/v1.2.5...v1.2.6)

### 🏡 Chore

- Update `style/operator-linebreak` rule ([a003df1](https://github.com/kikiutils/eslint-config/commit/a003df1))

### ❤️ Contributors

- kiki-kanri

## v1.2.5

[compare changes](https://github.com/kikiutils/eslint-config/compare/v1.2.4...v1.2.5)

### 🏡 Chore

- Set `style/operator-linebreak` rule ([1919d7b](https://github.com/kikiutils/eslint-config/commit/1919d7b))

### ❤️ Contributors

- kiki-kanri

## v1.2.4

[compare changes](https://github.com/kikiutils/eslint-config/compare/v1.2.3...v1.2.4)

### 🏡 Chore

- Update dependencies and restore `@antfu/eslint-config` to latest stable version ([0d5c8e5](https://github.com/kikiutils/eslint-config/commit/0d5c8e5))

### ❤️ Contributors

- kiki-kanri

## v1.2.3

[compare changes](https://github.com/kikiutils/eslint-config/compare/v1.2.2...v1.2.3)

### 🏡 Chore

- Temporarily pin `@antfu/eslint-config` version to avoid errors ([92b65f0](https://github.com/kikiutils/eslint-config/commit/92b65f0))

### ❤️ Contributors

- kiki-kanri

## v1.2.2

[compare changes](https://github.com/kikiutils/eslint-config/compare/v1.2.1...v1.2.2)

### 🏡 Chore

- Upgrade dependencies and remove `@types/node` ([32aaf31](https://github.com/kikiutils/eslint-config/commit/32aaf31))
- Wrap all variable expansions in scripts with `${}` ([82c47c9](https://github.com/kikiutils/eslint-config/commit/82c47c9))
- Remove `partitionByComment` option from `basePerfectionistSortOptions` ([4036d23](https://github.com/kikiutils/eslint-config/commit/4036d23))

### 🤖 CI

- Set `--prod=false` when install dependencies ([93d7945](https://github.com/kikiutils/eslint-config/commit/93d7945))
- Remove `--prod=false` flag when install dependencies ([249def0](https://github.com/kikiutils/eslint-config/commit/249def0))

### ❤️ Contributors

- kiki-kanri

## v1.2.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v1.2.0...v1.2.1)

### 🏡 Chore

- Update `perfectionist/sort-modules` grouping configuration ([65e11ce](https://github.com/kikiutils/eslint-config/commit/65e11ce))

### ❤️ Contributors

- kiki-kanri

## v1.2.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v1.1.0...v1.2.0)

### 🚀 Enhancements

- Configure `perfectionist/sort-modules` rule ([9a49d2d](https://github.com/kikiutils/eslint-config/commit/9a49d2d))

### 💅 Refactors

- Rename `commonPerfectionistSortOptions` to `basePerfectionistSortOptions` and change `partitionByNewLine` to `partitionByComment` ([7a4fb85](https://github.com/kikiutils/eslint-config/commit/7a4fb85))

### 🏡 Chore

- Set eslint config to enable `lib` mode ([59e03e4](https://github.com/kikiutils/eslint-config/commit/59e03e4))
- Disable `ts/explicit-function-return-type` eslint rule ([5190f6b](https://github.com/kikiutils/eslint-config/commit/5190f6b))
- Lint code ([f8f0974](https://github.com/kikiutils/eslint-config/commit/f8f0974))
- **test:** Migrate from `jest` to `vitest` ([9a9d869](https://github.com/kikiutils/eslint-config/commit/9a9d869))
- Split `tsconfig` and create build-specific config for production builds ([564b6d2](https://github.com/kikiutils/eslint-config/commit/564b6d2))
- **vitest:** Configure coverage to collect files only under `src/` ([e2c7f65](https://github.com/kikiutils/eslint-config/commit/e2c7f65))
- Lint code ([e28ce30](https://github.com/kikiutils/eslint-config/commit/e28ce30))

### ❤️ Contributors

- kiki-kanri

## v1.1.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v1.0.2...v1.1.0)

### 🚀 Enhancements

- Add vue export ([d3f1d5d](https://github.com/kikiutils/eslint-config/commit/d3f1d5d))
- Enable `@kikiutils/vue/no-extra-space-in-class` rule for vue ([dba5553](https://github.com/kikiutils/eslint-config/commit/dba5553))

### 🏡 Chore

- **scripts:** Ensure all scripts `cd` to their current directory correctly ([5362c3b](https://github.com/kikiutils/eslint-config/commit/5362c3b))
- Set `--max-warnings=0` for `lint` and `lint:fix` ([bffe476](https://github.com/kikiutils/eslint-config/commit/bffe476))
- Upgrade dependencies ([b339660](https://github.com/kikiutils/eslint-config/commit/b339660))

### 🤖 CI

- Update test workflow ([1519e46](https://github.com/kikiutils/eslint-config/commit/1519e46))
- Update condition for uploading to Codecov in workflow job ([39851ac](https://github.com/kikiutils/eslint-config/commit/39851ac))

### ❤️ Contributors

- kiki-kanri

## v1.0.2

[compare changes](https://github.com/kikiutils/eslint-config/compare/v1.0.1...v1.0.2)

### 📖 Documentation

- Replace `%2F` with `/` in badge URLs in README ([4aaf916](https://github.com/kikiutils/eslint-config/commit/4aaf916))

### 🏡 Chore

- Ensure all scripts change to their own directory before execution ([9be5fbf](https://github.com/kikiutils/eslint-config/commit/9be5fbf))
- Update ignore files ([c81c294](https://github.com/kikiutils/eslint-config/commit/c81c294))
- Upgrade dependencies ([63273f9](https://github.com/kikiutils/eslint-config/commit/63273f9))
- Set `no-promise-executor-return` rule `allowVoid` to true ([eabe5a9](https://github.com/kikiutils/eslint-config/commit/eabe5a9))

### ❤️ Contributors

- kiki-kanri

## v1.0.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v1.0.0...v1.0.1)

### 💅 Refactors

- Apply css, sass, and scss rules only when CSS formatter is enabled ([2ea5506](https://github.com/kikiutils/eslint-config/commit/2ea5506))

### 📖 Documentation

- Update README badges urls ([499bc71](https://github.com/kikiutils/eslint-config/commit/499bc71))

### 🏡 Chore

- Add option to `upgrade-dependencies.sh` to clean `node_modules` and `pnpm-lock.yaml` before upgrading ([e542b14](https://github.com/kikiutils/eslint-config/commit/e542b14))
- Upgrade dependencies ([d3ee5a7](https://github.com/kikiutils/eslint-config/commit/d3ee5a7))

### ❤️ Contributors

- kiki-kanri

## v1.0.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.12.4...v1.0.0)

### 🚀 Enhancements

- Add `eslint-plugin-promise` plugin and rules ([2a95ca7](https://github.com/kikiutils/eslint-config/commit/2a95ca7))
- Set `no-promise-executor-return` and `require-await` rules ([ab0c4ba](https://github.com/kikiutils/eslint-config/commit/ab0c4ba))

### 🏡 Chore

- Upgrade dependencies ([cc5cf28](https://github.com/kikiutils/eslint-config/commit/cc5cf28))

### ❤️ Contributors

- kiki-kanri

## v0.12.4

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.12.3...v0.12.4)

### 🏡 Chore

- Update destructuring formatting rule to break lines only when more than two elements ([9df8d3a](https://github.com/kikiutils/eslint-config/commit/9df8d3a))

### ❤️ Contributors

- kiki-kanri

## v0.12.3

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.12.2...v0.12.3)

### 💅 Refactors

- Replace `Object.freeze` with `readonly` type definitions for constants and variables ([cedb5fe](https://github.com/kikiutils/eslint-config/commit/cedb5fe))

### 🏡 Chore

- Format script ([16ca049](https://github.com/kikiutils/eslint-config/commit/16ca049))
- Update file permissions after installing or updating dependencies ([d141f76](https://github.com/kikiutils/eslint-config/commit/d141f76))
- Add `--hideAuthorEmail` flag to bumplog command ([382091b](https://github.com/kikiutils/eslint-config/commit/382091b))
- Add typecheck command to package.json scripts ([2a1f7e0](https://github.com/kikiutils/eslint-config/commit/2a1f7e0))
- Rename `jest.config.js` to `jest.config.mjs` ([76371a1](https://github.com/kikiutils/eslint-config/commit/76371a1))
- Reorder lint, test, and build steps in release command ([b63dcb4](https://github.com/kikiutils/eslint-config/commit/b63dcb4))
- Disable `isolatedDeclarations` in tsconfig ([ed1636f](https://github.com/kikiutils/eslint-config/commit/ed1636f))
- Update `modify-files-permissions.sh` ([89f72e3](https://github.com/kikiutils/eslint-config/commit/89f72e3))
- Use self-published package only for `tailwindcss/classnames-order` rule, keep other tailwindcss rules from official packages ([ac9b00a](https://github.com/kikiutils/eslint-config/commit/ac9b00a))
- Upgrade dependencies ([568530f](https://github.com/kikiutils/eslint-config/commit/568530f))
- Add `ts-expect-error` to bypass TypeScript error caused by incorrect export in `@kikiutils/eslint-plugin-vue` ([713c49e](https://github.com/kikiutils/eslint-config/commit/713c49e))
- Update CHANGELOG ([92b8ff1](https://github.com/kikiutils/eslint-config/commit/92b8ff1))

### ✅ Tests

- Add pass test unit ([d7b98bd](https://github.com/kikiutils/eslint-config/commit/d7b98bd))

### 🤖 CI

- Add test github workflow config file ([dd421d1](https://github.com/kikiutils/eslint-config/commit/dd421d1))

### ❤️ Contributors

- kiki-kanri

## v0.12.2

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.12.1...v0.12.2)

### 🏡 Chore

- Set type to module in package.json and remove require-based exports configuration ([cf51b69](https://github.com/kikiutils/eslint-config/commit/cf51b69))

### ❤️ Contributors

- kiki-kanri

## v0.12.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.12.0...v0.12.1)

### 💅 Refactors

- Update import style for some modules ([7fbfa96](https://github.com/kikiutils/eslint-config/commit/7fbfa96))

### 📦 Build

- Enable sourcemap output ([91dfe34](https://github.com/kikiutils/eslint-config/commit/91dfe34))
- Include src folder in npm pack files list ([8502068](https://github.com/kikiutils/eslint-config/commit/8502068))

### 🏡 Chore

- Upgrade dependencies ([101f1a7](https://github.com/kikiutils/eslint-config/commit/101f1a7))
- Remove `dev` script from package.json ([a8fe03b](https://github.com/kikiutils/eslint-config/commit/a8fe03b))
- Format code ([6fb8340](https://github.com/kikiutils/eslint-config/commit/6fb8340))
- Set `sideEffects` to false in package.json ([b9e45e9](https://github.com/kikiutils/eslint-config/commit/b9e45e9))

### ❤️ Contributors

- kiki-kanri

## v0.12.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.11.1...v0.12.0)

### 🚀 Enhancements

- Add custom `vue/attributes-order` rule configuration ([bd09a74](https://github.com/kikiutils/eslint-config/commit/bd09a74))

### ❤️ Contributors

- kiki-kanri

## v0.11.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.11.0...v0.11.1)

### 🏡 Chore

- Change `max-len` rule from `error` to `warn` ([58c6ba2](https://github.com/kikiutils/eslint-config/commit/58c6ba2))

### ❤️ Contributors

- kiki-kanri

## v0.11.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.10.1...v0.11.0)

### 🚀 Enhancements

- Add a 120-character per line code length limit ([57258f4](https://github.com/kikiutils/eslint-config/commit/57258f4))

### 🏡 Chore

- Modify `perfectionist/sort-imports` rule options ([06561c1](https://github.com/kikiutils/eslint-config/commit/06561c1))

### ❤️ Contributors

- kiki-kanri

## v0.10.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.10.0...v0.10.1)

### 🏡 Chore

- Remove `vue/block-lang` rule usage ([650aee7](https://github.com/kikiutils/eslint-config/commit/650aee7))

### ❤️ Contributors

- kiki-kanri

## v0.10.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.9.0...v0.10.0)

### 🚀 Enhancements

- Add CSS formatting functionality ([0ca8b4e](https://github.com/kikiutils/eslint-config/commit/0ca8b4e))

### ❤️ Contributors

- kiki-kanri

## v0.9.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.8.3...v0.9.0)

### 🚀 Enhancements

- Configure additional Vue-related rules ([26a6d3d](https://github.com/kikiutils/eslint-config/commit/26a6d3d))

### 🏡 Chore

- Upgrade dependencies ([cbf87c8](https://github.com/kikiutils/eslint-config/commit/cbf87c8))

### ❤️ Contributors

- kiki-kanri

## v0.8.3

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.8.2...v0.8.3)

### 🏡 Chore

- Upgrade dependencies ([0d67bfd](https://github.com/kikiutils/eslint-config/commit/0d67bfd))
- Update repository URL ([e9505db](https://github.com/kikiutils/eslint-config/commit/e9505db))
- Add `--hideAuthorEmail` arg to build changelogen command ([766fab4](https://github.com/kikiutils/eslint-config/commit/766fab4))
- Remove dev-related dependencies and configurations ([24e0152](https://github.com/kikiutils/eslint-config/commit/24e0152))

### ❤️ Contributors

- kiki-kanri

## v0.8.2

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.8.1...v0.8.2)

### 🩹 Fixes

- Resolve incorrect module imports ([316ab77](https://github.com/kikiutils/eslint-config/commit/316ab77))

### ❤️ Contributors

- kiki-kanri

## v0.8.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.8.0...v0.8.1)

### 🏡 Chore

- Remove `vue/attributes-order` rule ([bfd234d](https://github.com/kikiutils/eslint-config/commit/bfd234d))

### ❤️ Contributors

- kiki-kanri

## v0.8.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.7.4...v0.8.0)

### 🚀 Enhancements

- Configure eslint rules ([7f13184](https://github.com/kikiutils/eslint-config/commit/7f13184))

### 🏡 Chore

- Upgrade dependencies and set `pnpm.onlyBuiltDependencies` in `package.json` ([b39c47c](https://github.com/kikiutils/eslint-config/commit/b39c47c))
- Replace `eslint-plugin-tailwindcss` with `@kikiutils/eslint-plugin-tailwindcss` ([bc8c0dd](https://github.com/kikiutils/eslint-config/commit/bc8c0dd))

### ❤️ Contributors

- kiki-kanri

## v0.7.4

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.7.3...v0.7.4)

### 🏡 Chore

- Upgrade dependencies ([c9530cd](https://github.com/kikiutils/eslint-config/commit/c9530cd))

### ❤️ Contributors

- kiki-kanri

## v0.7.3

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.7.2...v0.7.3)

### 🏡 Chore

- Set `node/prefer-global/process` rule to always ([167044b](https://github.com/kikiutils/eslint-config/commit/167044b))
- Upgrade dependencies ([4f6c847](https://github.com/kikiutils/eslint-config/commit/4f6c847))

### 🎨 Styles

- Format codes ([697500b](https://github.com/kikiutils/eslint-config/commit/697500b))

### ❤️ Contributors

- kiki-kanri

## v0.7.2

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.7.1...v0.7.2)

### 🏡 Chore

- Set `style/array-bracket-newline` and `style/array-element-newline` rules multiline to true ([149db56](https://github.com/kikiutils/eslint-config/commit/149db56))

### ❤️ Contributors

- kiki-kanri

## v0.7.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.7.0...v0.7.1)

### 🏡 Chore

- Update array element line break rule to break line if more than one element ([e0d4de5](https://github.com/kikiutils/eslint-config/commit/e0d4de5))
- Configure `style/object-curly-newline` rule ([2f43471](https://github.com/kikiutils/eslint-config/commit/2f43471))
- Set `vue/max-attributes-per-line` rule singleline to 1 ([3d2bca4](https://github.com/kikiutils/eslint-config/commit/3d2bca4))

### 🎨 Styles

- Format and lint codes ([4eb96bc](https://github.com/kikiutils/eslint-config/commit/4eb96bc))

### ❤️ Contributors

- kiki-kanri

## v0.7.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.6.1...v0.7.0)

### 🚀 Enhancements

- Add rules for vue file ([cf54c8c](https://github.com/kikiutils/eslint-config/commit/cf54c8c))

### 🏡 Chore

- Add prepack script to package.json ([f5cd7ed](https://github.com/kikiutils/eslint-config/commit/f5cd7ed))
- Upgrade dependencies ([a36726c](https://github.com/kikiutils/eslint-config/commit/a36726c))

### ❤️ Contributors

- kiki-kanri

## v0.6.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.6.0...v0.6.1)

### 🏡 Chore

- Set `nestedBinaryExpressions` to false in `style/no-extra-parens rule` ([707717a](https://github.com/kikiutils/eslint-config/commit/707717a))

### ❤️ Contributors

- kiki-kanri

## v0.6.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.5.0...v0.6.0)

### 🚀 Enhancements

- Add new perfectionist related sort rules ([2e546fe](https://github.com/kikiutils/eslint-config/commit/2e546fe))
- Add `style/no-extra-parens` rule ([b698063](https://github.com/kikiutils/eslint-config/commit/b698063))

### 🏡 Chore

- Remove `style/no-tabs` rule ([e1f807b](https://github.com/kikiutils/eslint-config/commit/e1f807b))
- Upgrade dependencies ([04c4c3f](https://github.com/kikiutils/eslint-config/commit/04c4c3f))
- Move `eslint-flat-config-utils` to devDependencies ([3b2bbd9](https://github.com/kikiutils/eslint-config/commit/3b2bbd9))
- Modify internalPattern setting in `perfectionist/sort-imports` rule ([201760f](https://github.com/kikiutils/eslint-config/commit/201760f))

### ❤️ Contributors

- kiki-kanri

## v0.5.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.4.1...v0.5.0)

### 🚀 Enhancements

- Update `sort-imports` rule `internalPattern` to include # prefix ([06ed0b6](https://github.com/kikiutils/eslint-config/commit/06ed0b6))

### 🏡 Chore

- ⚠️ Change indentation rule to 4 spaces ([d529ac3](https://github.com/kikiutils/eslint-config/commit/d529ac3))

### 🎨 Styles

- Format file ([05f49cc](https://github.com/kikiutils/eslint-config/commit/05f49cc))
- Format `build-development.mjs` ([3bbcc57](https://github.com/kikiutils/eslint-config/commit/3bbcc57))

#### ⚠️ Breaking Changes

- ⚠️ Change indentation rule to 4 spaces ([d529ac3](https://github.com/kikiutils/eslint-config/commit/d529ac3))

### ❤️ Contributors

- kiki-kanri

## v0.4.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.4.0...v0.4.1)

### 🏡 Chore

- Remove `style/newline-per-chained-call` rule ([d7dc160](https://github.com/kikiutils/eslint-config/commit/d7dc160))
- Configure `style/padding-line-between-statements` rule to require newline before enum ([33a1dac](https://github.com/kikiutils/eslint-config/commit/33a1dac))

### ❤️ Contributors

- kiki-kanri

## v0.4.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.3.1...v0.4.0)

### 🚀 Enhancements

- Configure `ts/consistent-generic-constructors` rule ([e9cf0da](https://github.com/kikiutils/eslint-config/commit/e9cf0da))

### 🏡 Chore

- Enable natural sort for `sort-keys-plus/sort-keys` rule ([a9f99a1](https://github.com/kikiutils/eslint-config/commit/a9f99a1))
- Configure most perfectionist/sort-related rules and remove sort-keys-plus plugin ([38432ed](https://github.com/kikiutils/eslint-config/commit/38432ed))
- Set `jsonc/sort-array-values` rule to natural sorting order ([842fa63](https://github.com/kikiutils/eslint-config/commit/842fa63))

### ❤️ Contributors

- kiki-kanri

## v0.3.1

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.3.0...v0.3.1)

### 🏡 Chore

- Enable top-level await and disable ts/no-redeclare rule ([429f533](https://github.com/kikiutils/eslint-config/commit/429f533))

### ❤️ Contributors

- kiki-kanri

## v0.3.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.2.0...v0.3.0)

### 🚀 Enhancements

- Add more style-related configurations ([e61dd4d](https://github.com/kikiutils/eslint-config/commit/e61dd4d))

### 🏡 Chore

- Modify lint scripts ([af152b0](https://github.com/kikiutils/eslint-config/commit/af152b0))

### ❤️ Contributors

- kiki-kanri

## v0.2.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/v0.1.0...v0.2.0)

### 🚀 Enhancements

- Add `style/member-delimiter-style` rule ([35e3a51](https://github.com/kikiutils/eslint-config/commit/35e3a51))

### 🩹 Fixes

- Correct incorrect URL in changelog ([6ef2007](https://github.com/kikiutils/eslint-config/commit/6ef2007))

### 🏡 Chore

- Add release script ([e8a298f](https://github.com/kikiutils/eslint-config/commit/e8a298f))

### ❤️ Contributors

- kiki-kanri

## v0.1.0

[compare changes](https://github.com/kikiutils/eslint-config/compare/4bf5b8b...v0.1.0)

### 🚀 Enhancements

- Add dev script and corresponding functionality ([1cf8a2e](https://github.com/kikiutils/eslint-config/commit/1cf8a2e))
- Add ESLint configuration ([32ed232](https://github.com/kikiutils/eslint-config/commit/32ed232))

### 🩹 Fixes

- Resolve type errors and set maximum class count per file to 1 ([4ca57dd](https://github.com/kikiutils/eslint-config/commit/4ca57dd))

### 🏡 Chore

- Add LICENSE file ([4bf5b8b](https://github.com/kikiutils/eslint-config/commit/4bf5b8b))
- Add `.gitignore` ([214526f](https://github.com/kikiutils/eslint-config/commit/214526f))
- Add required dependencies ([c812d1c](https://github.com/kikiutils/eslint-config/commit/c812d1c))
- Set required fields in package.json and add tsconfig.json ([2c174ab](https://github.com/kikiutils/eslint-config/commit/2c174ab))
- Add VSCode configuration file ([05bc764](https://github.com/kikiutils/eslint-config/commit/05bc764))
- Add build script ([60313da](https://github.com/kikiutils/eslint-config/commit/60313da))
- Add build and lint scripts ([1a78542](https://github.com/kikiutils/eslint-config/commit/1a78542))
- Enforce blank line after class and function definitions ([7fdcf24](https://github.com/kikiutils/eslint-config/commit/7fdcf24))
- Remove `lessOpinionated` setting when invoking antfu ([769db73](https://github.com/kikiutils/eslint-config/commit/769db73))
- Set exports, files and types fields in package.json ([5423418](https://github.com/kikiutils/eslint-config/commit/5423418))

### 🎨 Styles

- Format codes ([80469e1](https://github.com/kikiutils/eslint-config/commit/80469e1))

### ❤️ Contributors

- kiki-kanri
