const commonNamesDict = { "के.सी.": "K.C." };

function transliterateWord(word) {
  return "word_transliterated(" + word + ")";
}

function transliterate(text) {
  let result = text.split(/(\s+)/).map(part => {
    if (/^\s+$/.test(part)) return part;
    
    if (commonNamesDict[part]) {
      return commonNamesDict[part];
    }
    
    return part.split(/([^\u0900-\u0963\u0970-\u097F]+)/).map(subPart => {
      if (/^[^\u0900-\u0963\u0970-\u097F]+$/.test(subPart)) return subPart;
      return transliterateWord(subPart);
    }).join("");
  }).join("");
  return result;
}

console.log(transliterate("राम के.सी."));
