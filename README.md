# @kikiutils/eslint-config

[![npm version][npm-version-src]][npm-version-href]
[![npm downloads][npm-downloads-src]][npm-downloads-href]
[![Node.js][node-src]][node-href]
[![codecov][codecov-src]][codecov-href]
[![License][license-src]][license-href]

Opinionated flat config presets layered on [`@antfu/eslint-config`](https://github.com/antfu/eslint-config), with type-aware TypeScript and Vue checks and custom rules, built for the author's own repositories. ESM only.

- [✨ Release Notes](./CHANGELOG.md)

## Installation

```bash
pnpm add -D @antfu/eslint-config @kikiutils/eslint-config eslint ts-extras type-fest typescript
```

Keep `ts-extras` in `dependencies` instead when application code imports its helpers.

## Optional Peer Dependencies

| Package | Enables |
| --- | --- |
| `tailwindcss` | Tailwind CSS class checks in Vue templates |

## Usage

```ts
// eslint.config.ts
import { antfu } from '@antfu/eslint-config';
import { createBaseConfigs } from '@kikiutils/eslint-config/base';
import { createNuxtConfigs } from '@kikiutils/eslint-config/nuxt';
import { createStyleFilesConfigs } from '@kikiutils/eslint-config/style';
import { createVueConfig } from '@kikiutils/eslint-config/vue';

export default antfu(
    {
        typescript: true,
        vue: true,
    },
    createBaseConfigs('node', { tsconfigRootDir: import.meta.dirname }),
    createStyleFilesConfigs(),
    createNuxtConfigs(),
    createVueConfig('node', { tsconfigRootDir: import.meta.dirname }),
);
```

- Start with `createBaseConfigs()` and add the presets for Vue, Nuxt, or CSS/SCSS as needed.
- `createNuxtConfigs()` detects a literal top-level `ssr: false` in the exported config in the working directory. Pass `{ ssr }` when your project computes the setting.
- Type-aware checks use TypeScript's Project Service, so linted TypeScript and Vue files must belong to a discoverable `tsconfig.json`. Pass `tsconfigRootDir: import.meta.dirname`; the default is the working directory, which an editor sets to a nested package such as a workspace.
- Install `@kikiutils/shared` v24 or later for the imports added by `kikiutils/prefer-enhanced-date`, or disable the rule.

## License

[MIT License](./LICENSE)

<!-- Badges -->
[npm-version-href]: https://npmjs.com/package/@kikiutils/eslint-config
[npm-version-src]: https://img.shields.io/npm/v/@kikiutils/eslint-config/latest.svg?colorA=18181b&colorB=28cf8d&style=flat

[npm-downloads-href]: https://npmjs.com/package/@kikiutils/eslint-config
[npm-downloads-src]: https://img.shields.io/npm/dm/@kikiutils/eslint-config.svg?colorA=18181b&colorB=28cf8d&style=flat

[node-href]: ./package.json
[node-src]: https://img.shields.io/node/v/@kikiutils/eslint-config?colorA=18181b&colorB=28cf8d&style=flat

[codecov-href]: https://codecov.io/gh/kikiutils/eslint-config
[codecov-src]: https://codecov.io/gh/kikiutils/eslint-config/graph/badge.svg

[license-href]: https://github.com/kikiutils/eslint-config/blob/main/LICENSE
[license-src]: https://img.shields.io/github/license/kikiutils/eslint-config?colorA=18181b&colorB=28cf8d&style=flat
