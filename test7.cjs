const commonNamesDict = { "यज्ञ": "Yagya", "के.सी.": "K.C." };
const matras = { 'ा': 'a' }; // mock
const consonants = { 'र': 'r', 'म': 'm', 'श': 'sh', 'व': 'w' }; // mock
const vowels = { 'इ': 'i' };

function transliterateWord(word) {
  let romanWord = "";
  for (let i = 0; i < word.length; i++) {
    if (consonants[word[i]]) romanWord += consonants[word[i]];
    else romanWord += word[i]; // mock
  }
  return romanWord;
}

function transliterate(text, options) {
  if (!text) return "";
  let result = text;
  
  const dict = { ...commonNamesDict, ...(options?.customDictionary || {}) };
  for (const [key, value] of Object.entries(dict)) {
    let finalValue = value;
    if (options?.gyaVariant === 'jnya') {
       finalValue = finalValue.replace(/Gy/g, 'Jny').replace(/gy/g, 'jny');
    }
    const escapedKey = key.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`(?<![\\u0900-\\u097F])${escapedKey}(?![\\u0900-\\u097F])`, 'g');
    result = result.replace(regex, finalValue);
  }

  result = result.split(/([^\u0900-\u0963\u0970-\u097F]+)/).map(part => {
    if (/^[^\u0900-\u0963\u0970-\u097F]+$/.test(part)) return part;
    return transliterateWord(part); // simplified
  }).join("");

  if (options?.casing === 'lower') {
    return result.toLowerCase();
  } else if (options?.casing === 'upper') {
    return result.toUpperCase();
  } else if (options?.casing === 'title' || options?.casing === undefined) {
    return result.toLowerCase().replace(/(?:^|[\s-])\S/g, match => match.toUpperCase());
  }
  return result;
}

console.log(transliterate("राम के.सी. यज्ञ यज्ञेश्वर", { casing: 'title' }));
