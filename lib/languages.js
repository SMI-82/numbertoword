"use strict";

const { createSlavicConverter } = require("./slavic");
const { createEnglishConverter } = require("./english");

/**
 * Converters for every supported language, keyed by the lower-case language code.
 * Modules are required statically so bundlers can see them.
 *
 * @type {Readonly<Object<string, {maxDigits: number, convert: function(string, Object): string[]}>>}
 */
const languages = Object.freeze({
    ru: createSlavicConverter(require("./lang/ru.json")),
    ua: createSlavicConverter(require("./lang/ua.json")),
    en: createEnglishConverter(require("./lang/en.json"))
});

module.exports = languages;
