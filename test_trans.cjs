"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.transliterateWord = transliterateWord;
exports.transliterate = transliterate;
var dictionary_1 = require("./test_dict.cjs");
var consonants = {
    'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ng',
    'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'ny',
    'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
    'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
    'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
    'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'w', 'श': 'sh',
    'ष': 'sh', 'स': 's', 'ह': 'h', 'क्ष': 'ksh', 'त्र': 'tr', 'ज्ञ': 'gy'
};
var vowels = {
    'अ': 'a', 'आ': 'a', 'इ': 'i', 'ई': 'i', 'उ': 'u', 'ऊ': 'u',
    'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऋ': 'ri'
};
var matras = {
    'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u',
    'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
    'ं': 'n', 'ँ': 'n', 'ः': 'h', '्': ''
};
function transliterateWord(word, options) {
    // Use custom dictionary overrides first
    if ((options === null || options === void 0 ? void 0 : options.customDictionary) && options.customDictionary[word]) {
        return options.customDictionary[word];
    }
    // Use embedded local dictionary first
    if (dictionary_1.commonNamesDict[word]) {
        var dictResult = dictionary_1.commonNamesDict[word];
        if ((options === null || options === void 0 ? void 0 : options.gyaVariant) === 'jnya') {
            dictResult = dictResult.replace(/Gy/g, 'Jny').replace(/gy/g, 'jny');
        }
        return dictResult;
    }
    var romanWord = "";
    for (var i = 0; i < word.length; i++) {
        var char = word[i];
        var nextChar = word[i + 1];
        if (char in consonants) {
            var consonantStr = consonants[char];
            if (char === 'ज्ञ' && (options === null || options === void 0 ? void 0 : options.gyaVariant) === 'jnya') {
                consonantStr = 'jny';
            }
            romanWord += consonantStr;
            // Schwa deletion rule: if there is no succeeding vowel/matra/halant, append 'a'
            // Except at the end of the word where standard Nepali romanization drops the 'a'
            if (nextChar) {
                if (!(nextChar in matras) && !(nextChar in vowels)) {
                    romanWord += "a";
                }
            }
            else if (word.length === 1) {
                // Single consonant word (e.g., "म" meaning "I") keeps the inherent 'a'
                romanWord += "a";
            }
        }
        else if (char in vowels) {
            romanWord += vowels[char];
        }
        else if (char in matras) {
            romanWord += matras[char];
        }
        else {
            // Preserve original character if not found (e.g. spaces, numbers, punctuation)
            romanWord += char;
        }
    }
    // Capitalize name parts
    if (romanWord.length > 0) {
        romanWord = romanWord.charAt(0).toUpperCase() + romanWord.slice(1).toLowerCase();
    }
    return romanWord;
}
function transliterate(text, options) {
    if (!text)
        return "";
    var result = text.split(/(\s+)/).map(function (part) {
        // If it's just whitespace, return as is
        if (/^\s+$/.test(part))
            return part;
        return transliterateWord(part, options);
    }).join("");
    if ((options === null || options === void 0 ? void 0 : options.casing) === 'lower') {
        return result.toLowerCase();
    }
    else if ((options === null || options === void 0 ? void 0 : options.casing) === 'upper') {
        return result.toUpperCase();
    }
    else if ((options === null || options === void 0 ? void 0 : options.casing) === 'title' || (options === null || options === void 0 ? void 0 : options.casing) === undefined) {
        // Title Case: Capitalize first letter of every word (separated by space or hyphen)
        // Make the rest lowercase to ensure proper title casing
        return result.toLowerCase().replace(/(?:^|[\s-])\S/g, function (match) { return match.toUpperCase(); });
    }
    return result;
}
