"use strict";

const { splitIntoGroups, isEmptyGroup, maxDigitsForScales } = require("./groups");

/**
 * Word table of the English language.
 *
 * @typedef {Object} EnglishWordTable
 * @property {Object} words
 * @property {string[]} words.units  "zero" .. "nine", indexed by the digit.
 * @property {string[]} words.teens  "eleven" .. "nineteen", indexed by the units digit - 1.
 * @property {string[]} words.tens   "ten" .. "ninety", indexed by the tens digit - 1.
 * @property {string} words.hundred  The word "hundred".
 * @property {string} words.and      The conjunction placed after "hundred".
 * @property {string[]} scales       Scale words starting with "thousand".
 */

/**
 * Builds a converter that spells numbers in English (British style: "one hundred and one").
 *
 * @param {EnglishWordTable} table The English word table.
 * @returns {{maxDigits: number, convert: function(string, Object): string[]}}
 *          The converter and the longest digit string it supports.
 */
function createEnglishConverter(table) {
    const words = table.words;

    /**
     * Spells out the tens and units of a group as a single word ("seven", "fifteen", "forty-two").
     *
     * @param {number} tens  Tens digit, 0-9.
     * @param {number} units Units digit, 0-9; tens and units must not both be zero.
     * @returns {string} The word.
     */
    function spellTensAndUnits(tens, units) {
        if (tens === 0) {
            return words.units[units];
        }
        if (tens === 1 && units > 0) {
            return words.teens[units - 1];
        }
        if (units === 0) {
            return words.tens[tens - 1];
        }
        return words.tens[tens - 1] + "-" + words.units[units];
    }

    /**
     * Spells out one non-empty group followed by its scale word.
     *
     * @param {DigitGroup} group The group to spell out.
     * @returns {string[]} Words of the group.
     */
    function spellGroup(group) {
        const result = [];
        const hasTensOrUnits = group.tens > 0 || group.units > 0;
        if (group.hundreds > 0) {
            result.push(words.units[group.hundreds], words.hundred);
            if (hasTensOrUnits) {
                result.push(words.and);
            }
        }
        if (hasTensOrUnits) {
            result.push(spellTensAndUnits(group.tens, group.units));
        }
        if (group.scaleIndex > 0) {
            result.push(table.scales[group.scaleIndex - 1]);
        }
        return result;
    }

    /**
     * Converts a validated digit string into words. English has no grammatical gender here,
     * so the options are ignored.
     *
     * @param {string} digits Digits without leading zeros, at most maxDigits long.
     * @returns {string[]} The words.
     */
    function convert(digits) {
        if (digits === "0") {
            return [words.units[0]];
        }
        const result = [];
        for (const group of splitIntoGroups(digits)) {
            if (!isEmptyGroup(group)) {
                result.push(...spellGroup(group));
            }
        }
        return result;
    }

    return { maxDigits: maxDigitsForScales(table.scales), convert };
}

module.exports = { createEnglishConverter };
