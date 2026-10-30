"use strict";

/**
 * One three-digit group of a number ("thousands", "millions", ...).
 *
 * @typedef {Object} DigitGroup
 * @property {number} hundreds   Hundreds digit, 0-9.
 * @property {number} tens       Tens digit, 0-9.
 * @property {number} units      Units digit, 0-9.
 * @property {number} scaleIndex 0 for the lowest group, 1 for thousands, 2 for millions, and so on.
 */

/**
 * Splits a string of decimal digits into three-digit groups, most significant group first.
 *
 * @param {string} digits Non-empty string of decimal digits without leading zeros.
 * @returns {DigitGroup[]} The groups, ordered from the highest scale down to scale 0.
 */
function splitIntoGroups(digits) {
    const paddedLength = Math.ceil(digits.length / 3) * 3;
    const padded = digits.padStart(paddedLength, "0");
    const groupCount = paddedLength / 3;
    const groups = [];
    for (let groupNumber = 0; groupNumber < groupCount; groupNumber++) {
        const offset = groupNumber * 3;
        groups.push({
            hundreds: Number(padded[offset]),
            tens: Number(padded[offset + 1]),
            units: Number(padded[offset + 2]),
            scaleIndex: groupCount - 1 - groupNumber
        });
    }
    return groups;
}

/**
 * Tells whether all three digits of a group are zero.
 *
 * @param {DigitGroup} group The group to check.
 * @returns {boolean} True when the group contributes no words.
 */
function isEmptyGroup(group) {
    return group.hundreds === 0 && group.tens === 0 && group.units === 0;
}

/**
 * Computes the largest number of digits a word table can spell out.
 *
 * Scale 0 needs no word, every entry of `scales` adds one more three-digit group.
 *
 * @param {string[]} scales Scale words starting with "thousand".
 * @returns {number} Maximum supported digit count.
 */
function maxDigitsForScales(scales) {
    return (scales.length + 1) * 3;
}

module.exports = { splitIntoGroups, isEmptyGroup, maxDigitsForScales };
