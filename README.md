# numbertoword

Convert non-negative integers to words in **Russian**, **Ukrainian** and **English**,
with grammatical gender for Russian and Ukrainian. No dependencies.

```js
numberToWord.init("en").convert(1234567890).getString();
// "one billion two hundred and thirty-four million five hundred and sixty-seven thousand eight hundred and ninety"

numberToWord.init("ru").convert(21).getString();               // "двадцать один"
numberToWord.init("ru").setGender("w").convert(21).getString(); // "двадцать одна"
numberToWord.init("ua").convert(2000).getString();             // "дві тисячі"
```

## Requirements

Node.js 18 or newer.

## Install

```sh
npm install numbertoword
```

## Usage

CommonJS:

```js
const numberToWord = require("numbertoword");

numberToWord.init("en").convert(42).getString(); // "forty-two"
```

ES modules:

```js
import numberToWord from "numbertoword";

numberToWord.init("ua").convert(5).getString(); // "п'ять"
```

TypeScript declarations are included (`index.d.ts`).

## API

The package exports a single object. Every method except `getString()` and
`getArray()` returns that object, so calls can be chained. The object keeps its
settings (language, gender, last result) between calls.

### `init([language])`

Selects the language and resets the gender to `"m"`.

- `language` — `"ru"`, `"ua"` or `"en"`, case-insensitive (`"RU"` works too).
- Without an argument the current language is kept; before any `init()` call it is `"ru"`.
- An unsupported language throws an error and leaves the current settings untouched.

Calling `init()` is optional: if any other method is called first, the library
initialises itself with `"ru"`.

### `convert(value)`

Converts `value` to words and stores the result.

- `value` — a `number`, `bigint` or `string` holding a non-negative integer.
- Leading zeros and surrounding whitespace in strings are ignored (`"007"` → seven).
- Numbers above `Number.MAX_SAFE_INTEGER` (9007199254740991) lose precision as
  `number`, so pass them as a string or a BigInt: `convert("9007199254740993")`
  or `convert(9007199254740993n)`.

### `getString()`

Returns the last result as one string with words separated by spaces.
Returns `""` before the first `convert()`.

### `getArray()`

Returns the last result as an array of words (a fresh copy every call).
Returns `[]` before the first `convert()`.

```js
numberToWord.init("en").convert(121).getArray();
// ["one", "hundred", "and", "twenty-one"]
```

### `setGender([gender])`

Sets the grammatical gender of the counted noun: `"m"` (masculine, the default)
or `"w"` (feminine). It changes "one" and "two" in the last group of digits:

```js
numberToWord.init("ru").setGender("w").convert(1002).getString(); // "одна тысяча две"
numberToWord.init("ua").setGender("w").convert(22).getString();   // "двадцять дві"
```

- Without an argument the current gender is kept.
- Any value other than `"m"` or `"w"` throws an error.
- English has no gender here: valid values are accepted and ignored.
- `init()` resets the gender to `"m"`.

## Supported range

Every language supports numbers up to 102 digits (10^102 − 1); the largest
scale word is 10^99:

| Language | Max digits | Largest scale word  | Largest number       |
|----------|-----------:|---------------------|----------------------|
| `ru`     | 102        | дуотригинтиллион    | 10^102 − 1           |
| `ua`     | 102        | дуотригінтильйон    | 10^102 − 1           |
| `en`     | 102        | duotrigintillion    | 10^102 − 1           |

Leading zeros do not count towards the limit. Longer numbers throw an
`outOfRange` error.

## Errors

Invalid input throws an `Error` whose message is in the current language and
whose `code` property tells the reason:

| `code`                | When                                                     |
|-----------------------|----------------------------------------------------------|
| `missingNumber`       | `undefined`, `null`, empty or blank string               |
| `invalidType`         | anything that is not a number, bigint or string (booleans, arrays, objects, ...) |
| `nonNumeric`          | negative numbers, fractions, `NaN`, `Infinity`, strings with non-digit characters |
| `unsafeNumber`        | a `number` above `Number.MAX_SAFE_INTEGER`               |
| `outOfRange`          | more digits than the language supports                   |
| `invalidGender`       | `setGender()` with a value other than `"m"` / `"w"`      |
| `unsupportedLanguage` | `init()` with an unknown language (message in English)   |

Examples:

```js
try {
    numberToWord.init("en").convert(-5);
} catch (error) {
    error.code;    // "nonNumeric"
    error.message; // "Validation Error: The argument contains non-numeric characters!"
}

numberToWord.init("ru").convert(2 ** 53);
// Error: Ошибка валидации: Число слишком большое для типа number, передайте его строкой!

numberToWord.init("en").convert("1" + "0".repeat(102));
// Error: Validation Error: The number is out of the supported range: at most 102 digits!

numberToWord.init("de");
// Error: Unsupported language "de". Supported languages: ru, ua, en
```

## License

ISC
