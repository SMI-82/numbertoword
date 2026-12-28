# Changelog

## 2.0.1

- The repository moved to GitHub: https://github.com/SMI-82/numbertoword.
  No code changes.

## 2.0.0

### Breaking changes

- Invalid input now throws instead of returning wrong words:
  - numbers longer than the language supports (102 digits in every language)
    throw an `outOfRange` error; previously they produced "...llion" placeholders;
  - booleans, arrays, objects and other non-number/bigint/string values throw
    `invalidType`; previously they were coerced to strings;
  - `number` values above `Number.MAX_SAFE_INTEGER` throw `unsafeNumber`
    (pass them as a string or BigInt);
  - `setGender()` with a value other than `"m"` or `"w"` throws `invalidGender`;
  - an unknown language in `init()` throws `unsupportedLanguage` listing the
    supported languages; previously it failed with a module-not-found error.
- The package now declares an `exports` map. Only the main entry point
  (`numbertoword`) and `numbertoword/package.json` can be imported; deep imports
  such as `require("numbertoword/lib/ru_smi")` no longer work.
- The internal files were reorganised: `lib/ru_smi`, `lib/ua_smi` and
  `lib/en_smi` were replaced by `lib/slavic.js`, `lib/english.js`,
  `lib/languages.js`, `lib/groups.js` and the word tables in `lib/lang/*.json`.
- The keys in `helpers.json` were renamed (`missNumb` → `missingNumber`,
  `unsafe` → `unsafeNumber`) and new keys were added.
- `init()` now resets the gender to `"m"`. In 1.2.0 the gender was stored per
  language and survived later `init()` calls:
  ```js
  numberToWord.init("ru").setGender("w").convert(1);
  numberToWord.init("ru").convert(1).getString();
  // 1.2.0: "одна", 2.0.0: "один"
  ```
  Call `setGender("w")` after every `init()` that needs feminine forms.
- `getArray()` returns a copy; mutating it no longer affects `getString()`.
- `convert("00")`, `convert("000")` etc. return the zero word (1.2.0 returned
  an empty string).
- Node.js 18 or newer is required.

### Fixed

- `convert(0)` no longer crashes.
- `import numberToWord from "numbertoword"` works from ES modules.
- Russian spelling: "одиннадцать", "семнадцать".
- Ukrainian thousands: "дві тисячі", "три тисячі" (was "тисячи").
- Language codes are case-insensitive (`"RU"` works on every platform).
- `convert()`, `getString()`, `getArray()` and `setGender()` called before
  `init()` initialise the default language (`"ru"`) instead of crashing.
- `getArray()` never contains empty slots; English compound tens
  ("twenty-one") are built directly.
- The plural form of scale words is computed with numeric arithmetic.
- Methods return the library object explicitly, so they also work when
  detached (`const { init } = numberToWord`).

### Added

- Ukrainian and English support numbers up to 102 digits (10^99), the same as Russian.
- `error.code` on every error thrown by the library.
- TypeScript declarations (`index.d.ts`).
- README.md, LICENSE, tests (`npm test`).
