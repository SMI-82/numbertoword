/**
 * Supported language codes. The value is matched case-insensitively at runtime,
 * so upper-case codes such as "RU" are accepted as well.
 */
type Language = "ru" | "ua" | "en";

/** Grammatical gender of the counted noun: "m" masculine (default), "w" feminine. */
type Gender = "m" | "w";

/** Values stored in `error.code` of the errors thrown by the library. */
type NumberToWordErrorCode =
    | "missingNumber"
    | "nonNumeric"
    | "invalidType"
    | "unsafeNumber"
    | "outOfRange"
    | "invalidGender"
    | "unsupportedLanguage";

/** Error thrown by the library; the message is localised to the current language. */
interface NumberToWordError extends Error {
    code: NumberToWordErrorCode;
}

/** Chainable converter of non-negative integers into words. */
interface NumberToWord {
    /**
     * Selects the language and resets the gender to "m".
     * Without an argument the current language is kept ("ru" initially).
     * @throws {NumberToWordError} code "unsupportedLanguage" for an unknown language.
     */
    init(language?: Language | Uppercase<Language>): this;

    /**
     * Converts a non-negative integer. Numbers above Number.MAX_SAFE_INTEGER
     * must be passed as a string or bigint.
     * @throws {NumberToWordError} for missing, malformed, unsafe or out-of-range input.
     */
    convert(value: number | bigint | string): this;

    /** Last result as a space-separated string; "" before the first convert(). */
    getString(): string;

    /** Last result as an array of words (a copy); [] before the first convert(). */
    getArray(): string[];

    /**
     * Sets the gender used for "one"/"two" in Russian and Ukrainian; ignored for English.
     * Without an argument the current gender is kept.
     * @throws {NumberToWordError} code "invalidGender" for any other value.
     */
    setGender(gender?: Gender): this;
}

declare namespace numberToWord {
    export { Language, Gender, NumberToWordErrorCode, NumberToWordError, NumberToWord };
}

declare const numberToWord: NumberToWord;

export = numberToWord;
