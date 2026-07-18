const consonants = { 'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ng', 'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'ny', 'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n', 'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n', 'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm', 'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'w', 'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h', 'क्ष': 'ksh', 'त्र': 'tr', 'ज्ञ': 'gy' };
const vowels = { 'अ': 'a', 'आ': 'a', 'इ': 'i', 'ई': 'i', 'उ': 'u', 'ऊ': 'u', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऋ': 'ri' };
const matras = { 'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ं': 'n', 'ँ': 'n', 'ः': 'h', '्': '' };

function transliterateWord(word) {
  let romanWord = "";
  for (let i = 0; i < word.length; i++) {
    let char = word[i];
    let nextChar = word[i + 1];

    if (char in consonants) {
      romanWord += consonants[char];
      if (nextChar) {
        if (!(nextChar in matras) && !(nextChar in vowels)) {
          romanWord += "a";
        }
      } else if (word.length === 1) {
        romanWord += "a";
      }
    } else if (char in vowels) {
      romanWord += vowels[char];
    } else if (char in matras) {
      romanWord += matras[char];
    } else {
      romanWord += char;
    }
  }
  return romanWord;
}

function transliterate(text) {
  let result = text.split(/([^\u0900-\u0963\u0970-\u097F]+)/).map(part => {
    if (/^[^\u0900-\u0963\u0970-\u097F]+$/.test(part)) return part;
    return transliterateWord(part);
  }).join("");
  return result;
}
console.log(transliterate("म राम हुँ। आइ.टि. पढ्छु। 123 पौडेल"));
