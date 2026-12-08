// Everyone's shared ESLint flat config for Next.js + TypeScript apps.
// Usage (eslint.config.mjs):
//   import everyone from "@everyonesradio/config/eslint";
//   export default everyone({ tsconfigRootDir: import.meta.dirname });

import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import jsxA11y from "eslint-plugin-jsx-a11y";
import unusedImports from "eslint-plugin-unused-imports";
import tseslint from "typescript-eslint";

const TS_FILES = ["**/*.{ts,tsx,mts,cts}"];
// The files eslint-config-next registers its plugins (jsx-a11y, react) for.
const CODE_FILES = ["**/*.{js,jsx,mjs,ts,tsx,mts,cts}"];
const TEST_FILES = [
  "**/*.test.{ts,tsx}",
  "**/*.spec.{ts,tsx}",
  "**/__tests__/**/*.{ts,tsx}",
  "test/**/*.{ts,tsx}",
  "vitest.setup.ts",
];

export const defaultIgnores = [
  ".next/**",
  "out/**",
  "build/**",
  "dist/**",
  "coverage/**",
  "node_modules/**",
  ".claude/**",
  ".agents/**",
  ".cursor/**",
  "next-env.d.ts",
];

// Rules only newer react-hooks versions ship (Next 16+). Skipped when absent,
// so a repo on an older eslint-config-next still loads the config.
function reactHooksRules() {
  const plugin = nextVitals.find((c) => c.plugins?.["react-hooks"])?.plugins[
    "react-hooks"
  ];
  const has = (name) => Boolean(plugin?.rules?.[name]);
  return {
    "react-hooks/exhaustive-deps": "error",
    ...(has("set-state-in-effect") && {
      "react-hooks/set-state-in-effect": "warn",
    }),
    ...(has("refs") && { "react-hooks/refs": "warn" }),
  };
}

/**
 * @param {object} options
 * @param {string} options.tsconfigRootDir  Pass `import.meta.dirname`.
 * @param {string[]} [options.ignores]  Extra paths to ignore.
 * @param {object[]} [options.importPathGroups]  Extra `import/order` pathGroups,
 *   e.g. a UI kit that should sit with React.
 * @param {string[]} [options.formControls]  Components that count as form
 *   controls for `jsx-a11y/label-has-associated-control`.
 * @param {string} [options.uiDir]  Glob for the primitive components folder, where a11y
 *   label rules are relaxed (the wrappers handle it).
 * @param {object} [options.rules]  Repo-specific rule overrides.
 */
export default function everyone({
  tsconfigRootDir,
  ignores = [],
  importPathGroups = [],
  formControls = [
    "Input",
    "Textarea",
    "Select",
    "SelectTrigger",
    "Switch",
    "Checkbox",
    "RadioGroupItem",
  ],
  uiDir = "**/components/ui",
  rules = {},
} = {}) {
  if (!tsconfigRootDir) {
    throw new Error(
      "@everyonesradio/config/eslint: pass { tsconfigRootDir: import.meta.dirname }"
    );
  }

  return defineConfig([
    ...nextVitals,
    ...nextTs,
    ...[
      ...tseslint.configs.recommendedTypeChecked,
      ...tseslint.configs.stylisticTypeChecked,
    ].map((config) => ({ ...config, files: TS_FILES })),
    {
      files: TS_FILES,
      languageOptions: {
        parserOptions: { projectService: true, tsconfigRootDir },
      },
      plugins: { "unused-imports": unusedImports },
      rules: {
        ...jsxA11y.flatConfigs.recommended.rules,
        ...reactHooksRules(),

        // Types
        "@typescript-eslint/consistent-type-definitions": "off",
        "@typescript-eslint/consistent-type-imports": [
          "warn",
          { prefer: "type-imports", fixStyle: "inline-type-imports" },
        ],
        "@typescript-eslint/no-import-type-side-effects": "warn",
        "@typescript-eslint/no-misused-promises": [
          "error",
          { checksVoidReturn: { attributes: false } },
        ],
        "@typescript-eslint/no-floating-promises": "off",
        "@typescript-eslint/require-await": "off",
        "@typescript-eslint/prefer-nullish-coalescing": "off",

        // Ratchet: warnings today, errors once each repo is clean.
        "@typescript-eslint/no-explicit-any": "warn",
        "@typescript-eslint/no-non-null-assertion": "warn",
        "@typescript-eslint/no-unsafe-assignment": "warn",
        "@typescript-eslint/no-unsafe-member-access": "warn",
        "@typescript-eslint/no-unsafe-call": "warn",
        "@typescript-eslint/no-unsafe-return": "warn",
        "@typescript-eslint/no-unsafe-argument": "warn",
        "@typescript-eslint/no-unnecessary-condition": "warn",

        // Correctness
        eqeqeq: ["error", "always", { null: "ignore" }],
        "no-empty": ["error", { allowEmptyCatch: true }],

        // Unused code: one rule owns it, and `_` opts out.
        "@typescript-eslint/no-unused-vars": "off",
        "unused-imports/no-unused-imports": "warn",
        "unused-imports/no-unused-vars": [
          "error",
          {
            ignoreRestSiblings: true,
            argsIgnorePattern: "^_",
            varsIgnorePattern: "^_",
            caughtErrorsIgnorePattern: "^_",
            destructuredArrayIgnorePattern: "^_",
          },
        ],

        // Imports: React/Next first, then packages, then @/ and relative,
        // styles last. Alphabetized, blank line between groups.
        "import/order": [
          "warn",
          {
            groups: [
              ["builtin", "external"],
              "internal",
              "parent",
              "sibling",
              "index",
              "object",
              "unknown",
            ],
            pathGroups: [
              {
                pattern:
                  "{react,react-dom,react/**,react-dom/**,next,next/**,@tanstack/**}",
                group: "external",
                position: "before",
              },
              ...importPathGroups,
              {
                pattern: "{@/**, ./**, ../**}",
                group: "internal",
                position: "before",
              },
              {
                pattern: "*.{css,scss}, */styles/**",
                group: "unknown",
                patternOptions: { matchBase: true },
                position: "after",
              },
            ],
            pathGroupsExcludedImportTypes: [],
            "newlines-between": "always",
            alphabetize: { order: "asc", caseInsensitive: true },
          },
        ],
      },
    },
    {
      files: CODE_FILES,
      rules: {
        "jsx-a11y/no-autofocus": "off",
        "jsx-a11y/label-has-associated-control": [
          "error",
          { assert: "either", depth: 4, controlComponents: formControls },
        ],
      },
    },
    {
      files: [`${uiDir}/**/*.{jsx,tsx}`],
      rules: {
        "jsx-a11y/label-has-associated-control": "off",
        "jsx-a11y/click-events-have-key-events": "off",
        "jsx-a11y/no-noninteractive-element-interactions": "off",
      },
    },
    {
      files: TEST_FILES,
      rules: {
        "@typescript-eslint/no-empty-function": "off",
        "react/display-name": "off",
        "react-hooks/rules-of-hooks": "off",
        "react-hooks/exhaustive-deps": "off",
        "jsx-a11y/anchor-is-valid": "off",
        "@typescript-eslint/consistent-type-imports": [
          "warn",
          {
            prefer: "type-imports",
            fixStyle: "inline-type-imports",
            disallowTypeAnnotations: false,
          },
        ],
      },
    },
    ...(Object.keys(rules).length ? [{ rules }] : []),
    globalIgnores([...defaultIgnores, ...ignores]),
  ]);
}
