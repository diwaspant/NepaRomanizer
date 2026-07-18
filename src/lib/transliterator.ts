import { commonNamesDict } from './dictionary';

const consonants: Record<string, string> = {
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ng',
  'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'ny',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
  'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'w', 'श': 'sh',
  'ष': 'sh', 'स': 's', 'ह': 'h', 'क्ष': 'ksh', 'त्र': 'tr', 'ज्ञ': 'gy'
};

const vowels: Record<string, string> = {
  'अ': 'a', 'आ': 'a', 'इ': 'i', 'ई': 'i', 'उ': 'u', 'ऊ': 'u',
  'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऋ': 'ri'
};

const matras: Record<string, string> = {
  'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u',
  'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
  'ं': 'n', 'ँ': 'n', 'ः': 'h', '्': '' 
};

export interface TransliterateOptions {
  gyaVariant?: 'gya' | 'jnya';
  customDictionary?: Record<string, string>;
  casing?: 'title' | 'lower' | 'upper';
}

export function transliterateWord(word: string, options?: TransliterateOptions): string {
  // Use custom dictionary overrides first
  if (options?.customDictionary && options.customDictionary[word]) {
    return options.customDictionary[word];
  }

  // Use embedded local dictionary first
  if (commonNamesDict[word]) {
    let dictResult = commonNamesDict[word];
    if (options?.gyaVariant === 'jnya') {
      dictResult = dictResult.replace(/Gy/g, 'Jny').replace(/gy/g, 'jny');
    }
    return dictResult;
  }
  
  let romanWord = "";
  for (let i = 0; i < word.length; i++) {
    let char = word[i];
    let nextChar = word[i + 1];

    if (char in consonants) {
      let consonantStr = consonants[char];
      if (char === 'ज्ञ' && options?.gyaVariant === 'jnya') {
        consonantStr = 'jny';
      }
      romanWord += consonantStr;
      
      // Schwa deletion rule: if there is no succeeding vowel/matra/halant, append 'a'
      // Except at the end of the word where standard Nepali romanization drops the 'a'
      if (nextChar) {
        if (!(nextChar in matras) && !(nextChar in vowels)) {
          romanWord += "a";
        }
      } else if (word.length === 1) {
        // Single consonant word (e.g., "म" meaning "I") keeps the inherent 'a'
        romanWord += "a";
      }
    } else if (char in vowels) {
      romanWord += vowels[char];
    } else if (char in matras) {
      romanWord += matras[char];
    } else {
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

export function transliterate(text: string, options?: TransliterateOptions): string {
  if (!text) return "";
  
  let result = text;
  
  // Combine custom dictionary and common dictionary
  const dict = { ...commonNamesDict, ...(options?.customDictionary || {}) };
  
  // Replace dictionary words before splitting
  for (const [key, value] of Object.entries(dict)) {
    let finalValue = value;
    if (options?.gyaVariant === 'jnya') {
       finalValue = finalValue.replace(/Gy/g, 'Jny').replace(/gy/g, 'jny');
    }
    const escapedKey = key.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    // Ensure the match is bounded by non-Devanagari characters or string boundaries
    const regex = new RegExp(`(?<![\\u0900-\\u097F])${escapedKey}(?![\\u0900-\\u097F])`, 'g');
    result = result.replace(regex, finalValue);
  }

  result = result.split(/([^\u0900-\u0963\u0970-\u097F]+)/).map(part => {
    // If it consists entirely of non-Devanagari letters, return as is
    if (/^[^\u0900-\u0963\u0970-\u097F]+$/.test(part)) return part;
    return transliterateWord(part, options);
  }).join("");

  if (options?.casing === 'lower') {
    return result.toLowerCase();
  } else if (options?.casing === 'upper') {
    return result.toUpperCase();
  } else if (options?.casing === 'title' || options?.casing === undefined) {
    // Title Case: Capitalize first letter of every word (separated by space, hyphen, or dot)
    // Make the rest lowercase to ensure proper title casing
    return result.toLowerCase().replace(/(?:^|[\s.-])\S/g, match => match.toUpperCase());
  }
  return result;
}
