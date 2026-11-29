# {{package}}

[![npm version][npm-version-src]][npm-version-href]
[![npm downloads][npm-downloads-src]][npm-downloads-href]
[![Node.js][node-src]][node-href]
[![codecov][codecov-src]][codecov-href]
[![License][license-src]][license-href]

{{One sentence: what the package provides and its main differentiator, plus any package-wide limit (e.g. "ESM only", "Node.js only").}}

- [✨ Release Notes](./CHANGELOG.md)

## Installation

```bash
pnpm add {{package}}
```

<!-- Drop this section if the package has no optional peer dependencies. -->
## Optional Peer Dependencies

| Package | Enables |
| --- | --- |
| `{{peer}}` | {{One line: what it adds}} |

TypeScript and Vue configs enable type-aware checks using TypeScript's Project Service.
Linted files must belong to a discoverable `tsconfig.json`; project references are supported.
The default setup does not require an additional `typescript.tsconfigPath` option.
JavaScript files retain syntax-only linting.
TypeScript tool configs (`*.config.ts`, `*.config.mts`, `*.config.cts`) are excluded from type-aware checks.
TypeScript and Vue configs also enable nine selected `eslint-plugin-typefest` rules for `type-fest` types and `ts-extras` helpers, excluding TypeScript tool configs.
Both packages are required peer dependencies; keep `ts-extras` in runtime dependencies when application code imports its helpers.
Type-aware checks require Promise-returning functions to be `async` and returned promises to use `return await`.
Both `require-await` rules are disabled so `async` wrappers can preserve Promise-based error handling without an `await`.
Base configs keep linting Markdown itself, but exclude its code blocks from all lint rules.
Style configs format CSS and SCSS; indented Sass (`.sass`) is not supported.

## License

[MIT License](./LICENSE)

<!-- Badges -->
[npm-version-href]: https://npmjs.com/package/{{package}}
[npm-version-src]: https://img.shields.io/npm/v/{{package}}/latest.svg?colorA=18181b&colorB=28cf8d&style=flat

[npm-downloads-href]: https://npmjs.com/package/{{package}}
[npm-downloads-src]: https://img.shields.io/npm/dm/{{package}}.svg?colorA=18181b&colorB=28cf8d&style=flat

[node-href]: ./package.json
[node-src]: https://img.shields.io/node/v/{{package}}?colorA=18181b&colorB=28cf8d&style=flat

[codecov-href]: https://codecov.io/gh/{{owner}}/{{repo}}
[codecov-src]: https://codecov.io/gh/{{owner}}/{{repo}}/graph/badge.svg?token={{codecov_token}}

[license-href]: https://github.com/{{owner}}/{{repo}}/blob/main/LICENSE
[license-src]: https://img.shields.io/github/license/{{owner}}/{{repo}}?colorA=18181b&colorB=28cf8d&style=flat
