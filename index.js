"use strict";

const helpers = require("./helpers.json");
const languages = require("./lib/languages");

/** Language used until init() selects another one. */
const DEFAULT_LANGUAGE = "ru";

/** Gender used after every init(). */
const DEFAULT_GENDER = "m";

/** Accepted values of setGender(). */
const SUPPORTED_GENDERS = ["m", "w"];

/**
 * Converts non-negative integers into words in Russian, Ukrainian or English.
 *
 * The exported object is a chainable singleton:
 * `numberToWord.init("en").convert(21).getString()` returns "twenty-one".
 */
const numberToWord = (function () {
    let currentLanguage = DEFAULT_LANGUAGE;
    let converter = null;
    let gender = DEFAULT_GENDER;
    let words = [];

    /**
     * Builds a localised validation error in the current language.
     *
     * @param {string} errorKey     Key of the message in helpers.json; also stored as error.code.
     * @param {Object<string, (string|number)>} [placeholders] Values substituted for {name} markers.
     * @returns {Error} The error, ready to be thrown.
     */
    function createValidationError(errorKey, placeholders) {
        let message = helpers.errors[errorKey][currentLanguage];
        for (const [name, value] of Object.entries(placeholders || {})) {
            message = message.replace("{" + name + "}", String(value));
        }
        const error = new Error(helpers.errors.general[currentLanguage] + ": " + message + "!");
        error.code = errorKey;
        return error;
    }

    /**
     * Selects the language and resets the gender to its default.
     *
     * @param {string} [language] Language code, case-insensitive; omitted keeps the current language.
     * @returns {void}
     * @throws {Error} When the language is not supported.
     */
    function initialise(language) {
        if (language !== undefined && language !== null) {
            const normalisedLanguage = typeof language === "string" ? language.trim().toLowerCase() : null;
            if (normalisedLanguage === null || !Object.prototype.hasOwnProperty.call(languages, normalisedLanguage)) {
                const error = new Error(
                    "Unsupported language \"" + String(language) + "\". Supported languages: "
                    + Object.keys(languages).join(", ")
                );
                error.code = "unsupportedLanguage";
                throw error;
            }
            currentLanguage = normalisedLanguage;
        }
        converter = languages[currentLanguage];
        gender = DEFAULT_GENDER;
    }

    /**
     * Initialises the default language if init() has not been called yet.
     *
     * @returns {void}
     */
    function ensureInitialised() {
        if (converter === null) {
            initialise();
        }
    }

    /**
     * Validates the user's input and turns it into a digit string without leading zeros.
     *
     * @param {*} value The value passed to convert().
     * @returns {string} Decimal digits, "0" for zero.
     * @throws {Error} When the value is missing, of a wrong type, not a non-negative integer,
     *                 an unsafe number, or longer than the language supports.
     */
    function normaliseInput(value) {
        if (value === undefined || value === null) {
            throw createValidationError("missingNumber");
        }
        const valueType = typeof value;
        if (valueType !== "number" && valueType !== "bigint" && valueType !== "string") {
            throw createValidationError("invalidType");
        }
        if (valueType === "number" && Number.isInteger(value) && !Number.isSafeInteger(value)) {
            throw createValidationError("unsafeNumber");
        }
        const text = String(value).trim();
        if (text === "") {
            throw createValidationError("missingNumber");
        }
        if (/\D/.test(text)) {
            throw createValidationError("nonNumeric");
        }
        // "007" -> "7", "000" -> "0"
        const digits = text.replace(/^0+(?=\d)/, "");
        if (digits.length > converter.maxDigits) {
            throw createValidationError("outOfRange", { maxDigits: converter.maxDigits });
        }
        return digits;
    }

    const api = {
        /**
         * Selects the language and resets the gender to "m".
         *
         * @param {string} [language] "ru", "ua" or "en", case-insensitive; omitted keeps the current language ("ru" initially).
         * @returns {Object} This instance, for chaining.
         * @throws {Error} When the language is not supported.
         */
        init: function (language) {
            initialise(language);
            return api;
        },

        /**
         * Converts a non-negative integer into words; read the result with getString() or getArray().
         *
         * @param {(number|bigint|string)} value The number; pass values above Number.MAX_SAFE_INTEGER as string or bigint.
         * @returns {Object} This instance, for chaining.
         * @throws {Error} When the value is invalid (see normaliseInput).
         */
        convert: function (value) {
            ensureInitialised();
            words = converter.convert(normaliseInput(value), { gender: gender });
            return api;
        },

        /**
         * Returns the last conversion result as a single space-separated string.
         *
         * @returns {string} The words, or an empty string before the first convert().
         */
        getString: function () {
            ensureInitialised();
            return words.join(" ");
        },

        /**
         * Returns the last conversion result as an array of words.
         *
         * @returns {string[]} A copy of the words, empty before the first convert().
         */
        getArray: function () {
            ensureInitialised();
            return words.slice();
        },

        /**
         * Sets the grammatical gender of the counted noun ("одна" vs "один").
         * Only Russian and Ukrainian use it; for English it is accepted and ignored.
         *
         * @param {string} [newGender] "m" (masculine) or "w" (feminine); omitted keeps the current gender.
         * @returns {Object} This instance, for chaining.
         * @throws {Error} When the gender is neither "m" nor "w".
         */
        setGender: function (newGender) {
            ensureInitialised();
            if (newGender === undefined || newGender === null) {
                return api;
            }
            if (!SUPPORTED_GENDERS.includes(newGender)) {
                throw createValidationError("invalidGender");
            }
            gender = newGender;
            return api;
        }
    };

    return api;
})();

module.exports = numberToWord;

if (require.main === module) {
    console.log(numberToWord.init().setGender().convert(1234567890).getString());
}
