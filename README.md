# @everyonesradio/config

Shared ESLint, Prettier and CI config for Everyone's Next.js + TypeScript repos.

## Use it

```bash
npm i -D github:everyonesradio/config#main eslint@^9 eslint-config-next@^16 prettier typescript
```

```js
// eslint.config.mjs
import everyone from "@everyonesradio/config/eslint";

export default everyone({ tsconfigRootDir: import.meta.dirname });
```

```json
// package.json
"prettier": "@everyonesradio/config/prettier"
```

```yaml
# .github/workflows/ci.yml
name: CI
on:
  pull_request:
  push:
    branches: [main, develop]
jobs:
  ci:
    uses: everyonesradio/config/.github/workflows/ci.yml@main
```

## Options

`everyone({ tsconfigRootDir, ignores, importPathGroups, formControls, uiDir, rules })`. See `eslint/index.mjs`.

## Versions

ESLint 9. The `import` plugin that ships with `eslint-config-next` doesn't run on ESLint 10 yet.

Rules and the reasons behind them are on the Engineering Practices page in Notion.
