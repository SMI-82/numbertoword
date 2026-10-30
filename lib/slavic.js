"use strict";

const { splitIntoGroups, isEmptyGroup, maxDigitsForScales } = require("./groups");

/**
 * Word table of a Slavic language (Russian, Ukrainian).
 *
 * @typedef {Object} SlavicWordTable
 * @property {Object} words
 * @property {string[]} words.units          "zero" .. "nine", indexed by the digit.
 * @property {string[]} words.unitsFeminine  Feminine "one" and "two", indexed by digit - 1.
 * @property {string[]} words.teens          "eleven" .. "nineteen", indexed by the units digit - 1.
 * @property {string[]} words.tens           "ten" .. "ninety", indexed by the tens digit - 1.
 * @property {string[]} words.hundreds       "one hundred" .. "nine hundred", indexed by the hundreds digit - 1.
 * @property {string[]} scales               Scale stems starting with "thousand".
 * @property {{thousand: PluralEndings, other: PluralEndings}} scaleEndings
 *           Endings appended to the scale stem: "thousand" is feminine, all larger scales are masculine.
 */

/**
 * @typedef {Object} PluralEndings
 * @property {string} one  Ending after 1, 21, 31, ...
 * @property {string} few  Ending after 2-4, 22-24, ...
 * @property {string} many Ending after 0, 5-20, 25-30, ...
 */

/**
 * Picks the plural form a scale word takes after the given two-digit count.
 *
 * @param {number} lastTwoDigits Tens and units of the group as a number, 0-99.
 * @returns {"one"|"few"|"many"} The plural form name.
 */
function selectPluralForm(lastTwoDigits) {
    const lastDigit = lastTwoDigits % 10;
    if (lastTwoDigits >= 10 && lastTwoDigits < 20) {
        return "many";
    }
    if (lastDigit === 1) {
        return "one";
    }
    if (lastDigit >= 2 && lastDigit <= 4) {
        return "few";
    }
    return "many";
}

/**
 * Builds a converter that spells numbers in a Slavic language described by a word table.
 *
 * @param {SlavicWordTable} table The language's word table.
 * @returns {{maxDigits: number, convert: function(string, {gender: string}): string[]}}
 *          The converter and the longest digit string it supports.
 */
function createSlavicConverter(table) {
    const words = table.words;

    /**
     * Returns the word for a units digit, using the feminine form where grammar requires it.
     *
     * @param {number} digit       Units digit, 1-9.
     * @param {boolean} feminine   Whether the counted noun is feminine.
     * @returns {string} The word.
     */
    function unitsWord(digit, feminine) {
        if (feminine && digit <= words.unitsFeminine.length) {
            return words.unitsFeminine[digit - 1];
        }
        return words.units[digit];
    }

    /**
     * Returns the scale word ("тысяча", "миллионов", ...) agreeing with the group's count.
     *
     * @param {DigitGroup} group A non-empty group with scaleIndex >= 1.
     * @returns {string} The inflected scale word.
     */
    function scaleWord(group) {
        const endings = group.scaleIndex === 1 ? table.scaleEndings.thousand : table.scaleEndings.other;
        const form = selectPluralForm(group.tens * 10 + group.units);
        return table.scales[group.scaleIndex - 1] + endings[form];
    }

    /**
     * Spells out one non-empty group followed by its scale word.
     *
     * @param {DigitGroup} group  The group to spell out.
     * @param {string} gender     Grammatical gender of the counted noun, "m" or "w".
     * @returns {string[]} Words of the group.
     */
    function spellGroup(group, gender) {
        const result = [];
        if (group.hundreds > 0) {
            result.push(words.hundreds[group.hundreds - 1]);
        }
        if (group.tens === 1 && group.units > 0) {
            result.push(words.teens[group.units - 1]);
        } else {
            if (group.tens > 0) {
                result.push(words.tens[group.tens - 1]);
            }
            if (group.units > 0) {
                // "thousand" is feminine; the lowest group follows the gender chosen by the caller
                const feminine = group.scaleIndex === 1 || (group.scaleIndex === 0 && gender === "w");
                result.push(unitsWord(group.units, feminine));
            }
        }
        if (group.scaleIndex > 0) {
            result.push(scaleWord(group));
        }
        return result;
    }

    /**
     * Converts a validated digit string into words.
     *
     * @param {string} digits  Digits without leading zeros, at most maxDigits long.
     * @param {{gender: string}} options Conversion options; gender is "m" or "w".
     * @returns {string[]} The words.
     */
    function convert(digits, options) {
        if (digits === "0") {
            return [words.units[0]];
        }
        const result = [];
        for (const group of splitIntoGroups(digits)) {
            if (!isEmptyGroup(group)) {
                result.push(...spellGroup(group, options.gender));
            }
        }
        return result;
    }

    return { maxDigits: maxDigitsForScales(table.scales), convert };
}

module.exports = { createSlavicConverter, selectPluralForm };
