"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const numberToWord = require("../index.js");

const ENTRY_POINT = path.join(__dirname, "..", "index.js");

/** Largest supported digit count per language, derived from the scale tables. */
const MAX_DIGITS = { ru: 102, ua: 102, en: 102 };

const cases = {
    ru: [
        [0, "ноль"],
        ["00", "ноль"],
        ["007", "семь"],
        [1, "один"],
        [2, "два"],
        [5, "пять"],
        [11, "одиннадцать"],
        [12, "двенадцать"],
        [17, "семнадцать"],
        [21, "двадцать один"],
        [100, "сто"],
        [101, "сто один"],
        [1000, "одна тысяча"],
        [2000, "две тысячи"],
        [5000, "пять тысяч"],
        [11000, "одиннадцать тысяч"],
        [12000, "двенадцать тысяч"],
        [21000, "двадцать одна тысяча"],
        [22000, "двадцать две тысячи"],
        [112000, "сто двенадцать тысяч"],
        [1000000, "один миллион"],
        [2000000, "два миллиона"],
        [5000000, "пять миллионов"],
        [12000000, "двенадцать миллионов"],
        [1000001, "один миллион один"],
        ["9007199254740993", "девять квадриллионов семь триллионов сто девяносто девять миллиардов двести пятьдесят четыре миллиона семьсот сорок тысяч девятьсот девяносто три"]
    ],
    ua: [
        [0, "нуль"],
        ["00", "нуль"],
        ["007", "сім"],
        [1, "один"],
        [2, "два"],
        [5, "п'ять"],
        [11, "одинадцять"],
        [17, "сімнадцять"],
        [21, "двадцять один"],
        [100, "сто"],
        [101, "сто один"],
        [1000, "одна тисяча"],
        [2000, "дві тисячі"],
        [5000, "п'ять тисяч"],
        [11000, "одинадцять тисяч"],
        [21000, "двадцять одна тисяча"],
        [1000000, "один мільйон"],
        [2000000, "два мільйони"],
        [5000000, "п'ять мільйонів"],
        ["9007199254740993", "дев'ять квадрильйонів сім трильйонів сто дев'яносто дев'ять мільярдів двісті п'ятдесят чотири мільйони сімсот сорок тисяч дев'ятсот дев'яносто три"]
    ],
    en: [
        [0, "zero"],
        ["00", "zero"],
        ["007", "seven"],
        [1, "one"],
        [2, "two"],
        [5, "five"],
        [10, "ten"],
        [11, "eleven"],
        [17, "seventeen"],
        [20, "twenty"],
        [21, "twenty-one"],
        [100, "one hundred"],
        [101, "one hundred and one"],
        [1000, "one thousand"],
        [1001, "one thousand one"],
        [2000, "two thousand"],
        [5000, "five thousand"],
        [11000, "eleven thousand"],
        [21000, "twenty-one thousand"],
        [1000000, "one million"],
        [2000000, "two million"],
        [5000000, "five million"],
        ["9007199254740993", "nine quadrillion seven trillion one hundred and ninety-nine billion two hundred and fifty-four million seven hundred and forty thousand nine hundred and ninety-three"]
    ]
};

/**
 * Loads a fresh, never-initialised copy of the library, bypassing the require cache.
 *
 * @returns {Object} A new library instance.
 */
function loadFreshInstance() {
    const resolvedPath = require.resolve(ENTRY_POINT);
    const sharedModule = require.cache[resolvedPath];
    delete require.cache[resolvedPath];
    const freshInstance = require(ENTRY_POINT);
    // put the shared instance back so other tests keep using it
    require.cache[resolvedPath] = sharedModule;
    return freshInstance;
}

/**
 * Asserts that a call throws an Error carrying the given error code.
 *
 * @param {function(): *} action The call expected to throw.
 * @param {string} expectedCode  The expected error.code.
 * @param {string} [label]       Message shown when the assertion fails.
 * @returns {void}
 */
function assertThrowsCode(action, expectedCode, label) {
    assert.throws(action, function (error) {
        return error instanceof Error && error.code === expectedCode;
    }, label);
}

for (const language of Object.keys(cases)) {
    test("convert in " + language, function () {
        for (const [input, expected] of cases[language]) {
            assert.equal(numberToWord.init(language).convert(input).getString(), expected, language + ": " + input);
        }
    });
}

test("russian feminine gender", function () {
    numberToWord.init("ru").setGender("w");
    assert.equal(numberToWord.convert(1).getString(), "одна");
    assert.equal(numberToWord.convert(2).getString(), "две");
    assert.equal(numberToWord.convert(21).getString(), "двадцать одна");
    assert.equal(numberToWord.convert(1001).getString(), "одна тысяча одна");
    assert.equal(numberToWord.convert(1000001).getString(), "один миллион одна");
    numberToWord.setGender("m");
});

test("ukrainian feminine gender", function () {
    assert.equal(numberToWord.init("ua").setGender("w").convert(22).getString(), "двадцять дві");
});

test("gender does not leak between init() calls", function () {
    numberToWord.init("ru").setGender("w");
    assert.equal(numberToWord.init("en").init("ru").convert(2).getString(), "два");
});

test("setGender() without argument keeps the current gender", function () {
    assert.equal(numberToWord.init("ru").setGender("w").setGender().convert(1).getString(), "одна");
});

test("setGender with an invalid value throws a localised error", function () {
    for (const invalidGender of ["f", "M", 1, true, {}]) {
        assertThrowsCode(function () {
            numberToWord.init("ru").setGender(invalidGender);
        }, "invalidGender", String(invalidGender));
    }
    assert.throws(function () {
        numberToWord.init("ua").setGender("x");
    }, /Неприпустимий рід/);
    assert.throws(function () {
        numberToWord.init("en").setGender("x");
    }, /Invalid gender/);
});

test("setGender is a no-op for English", function () {
    assert.equal(numberToWord.init("en").setGender("w").convert(21).getString(), "twenty-one");
    assert.equal(numberToWord.init("en").setGender("w").convert(1002).getString(), "one thousand two");
});

test("getArray returns words without holes and with joined hyphenated tens", function () {
    const words = numberToWord.init("en").convert(121021).getArray();
    assert.deepEqual(words, ["one", "hundred", "and", "twenty-one", "thousand", "twenty-one"]);
    assert.ok(words.every(function (word) {
        return typeof word === "string" && word.length > 0;
    }));
});

test("getArray returns a copy", function () {
    const words = numberToWord.init("en").convert(5).getArray();
    words.push("mutated");
    assert.deepEqual(numberToWord.getArray(), ["five"]);
});

test("invalid input throws", function () {
    const expectations = [
        [-5, "nonNumeric"],
        [1.5, "nonNumeric"],
        [NaN, "nonNumeric"],
        [Infinity, "nonNumeric"],
        ["abc", "nonNumeric"],
        ["-5", "nonNumeric"],
        ["1e3", "nonNumeric"],
        [-5n, "nonNumeric"],
        ["", "missingNumber"],
        ["   ", "missingNumber"],
        [undefined, "missingNumber"],
        [null, "missingNumber"],
        [2 ** 53, "unsafeNumber"],
        [true, "invalidType"],
        [false, "invalidType"],
        [[5], "invalidType"],
        [["1", "2"], "invalidType"],
        [{}, "invalidType"],
        [{ valueOf: function () { return 5; } }, "invalidType"],
        [Symbol("five"), "invalidType"]
    ];
    for (const [invalidValue, expectedCode] of expectations) {
        assertThrowsCode(function () {
            numberToWord.init("ru").convert(invalidValue);
        }, expectedCode, String(typeof invalidValue === "symbol" ? "symbol" : invalidValue));
    }
});

test("error messages are localised", function () {
    assert.throws(function () {
        numberToWord.init("ru").convert(null);
    }, { message: "Ошибка валидации: Не указано число!" });
    assert.throws(function () {
        numberToWord.init("ua").convert(null);
    }, { message: "Помилка валідації: Не вказано число!" });
    assert.throws(function () {
        numberToWord.init("en").convert(null);
    }, { message: "Validation Error: No number specified!" });
    assert.throws(function () {
        numberToWord.init("en").convert(2 ** 53);
    }, { message: "Validation Error: The number is too large for the number type; pass it as a string!" });
});

test("BigInt input", function () {
    assert.equal(numberToWord.init("en").convert(21n).getString(), "twenty-one");
    assert.equal(
        numberToWord.init("en").convert(9007199254740993n).getString(),
        numberToWord.init("en").convert("9007199254740993").getString()
    );
});

for (const language of Object.keys(MAX_DIGITS)) {
    test("range limit in " + language, function () {
        const maxDigits = MAX_DIGITS[language];
        const largest = "9".repeat(maxDigits);
        const words = numberToWord.init(language).convert(largest).getArray();
        assert.ok(words.length > 0);
        assert.ok(!words.some(function (word) {
            return word.includes("...");
        }));
        assert.equal(numberToWord.convert("0".repeat(50) + largest).getArray().length, words.length, "leading zeros do not count");
        assertThrowsCode(function () {
            numberToWord.init(language).convert("1" + "0".repeat(maxDigits));
        }, "outOfRange");
        assertThrowsCode(function () {
            numberToWord.init(language).convert(10n ** BigInt(maxDigits));
        }, "outOfRange");
        assert.throws(function () {
            numberToWord.init(language).convert("1" + "0".repeat(maxDigits));
        }, new RegExp(String(maxDigits)));
    });
}

test("all languages support the same number of digits", function () {
    const limits = Object.keys(MAX_DIGITS).map(function (language) {
        return MAX_DIGITS[language];
    });
    assert.ok(limits.every(function (limit) {
        return limit === limits[0];
    }));
    const probe = "1" + "0".repeat(limits[0]);
    for (const language of Object.keys(MAX_DIGITS)) {
        assertThrowsCode(function () {
            numberToWord.init(language).convert(probe);
        }, "outOfRange");
        assert.doesNotThrow(function () {
            numberToWord.init(language).convert(probe.slice(1));
        });
    }
});

test("language code is case-insensitive", function () {
    assert.equal(numberToWord.init("RU").convert(2).getString(), "два");
    assert.equal(numberToWord.init("Ua").convert(2).getString(), "два");
    assert.equal(numberToWord.init("EN").convert(2).getString(), "two");
    assert.throws(function () {
        numberToWord.init("EN").convert(null);
    }, /No number specified/);
});

test("init() without argument keeps the current language", function () {
    numberToWord.init("en");
    assert.equal(numberToWord.init().convert(3).getString(), "three");
});

test("unknown language throws and keeps the previous language", function () {
    numberToWord.init("en");
    for (const unknownLanguage of ["de", "", "ru_smi", "../helpers", 5]) {
        assertThrowsCode(function () {
            numberToWord.init(unknownLanguage);
        }, "unsupportedLanguage", String(unknownLanguage));
    }
    assert.throws(function () {
        numberToWord.init("de");
    }, /Supported languages: ru, ua, en/);
    assert.equal(numberToWord.convert(3).getString(), "three");
});

test("methods work before init() using the default language", function () {
    assert.equal(loadFreshInstance().convert(2).getString(), "два");
    assert.equal(loadFreshInstance().getString(), "");
    assert.deepEqual(loadFreshInstance().getArray(), []);
    assert.equal(loadFreshInstance().setGender("w").convert(2).getString(), "две");
});

test("methods keep working when detached from the instance", function () {
    const { init } = numberToWord;
    assert.equal(init("en").convert(4).getString(), "four");
});

test("ESM default import of the file", async function () {
    const imported = await import(pathToFileURL(ENTRY_POINT).href);
    assert.equal(imported.default.init("en").convert(42).getString(), "forty-two");
});

test("ESM default import via the package exports", async function () {
    const imported = await import("numbertoword");
    assert.equal(imported.default.init("ua").convert(3).getString(), "три");
});

test("CommonJS require via the package exports", function () {
    assert.equal(require("numbertoword").init("en").convert(7).getString(), "seven");
    assert.equal(require("numbertoword/package.json").name, "numbertoword");
});
