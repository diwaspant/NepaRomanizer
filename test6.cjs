const commonNamesDict = { "यज्ञ": "Yagya", "के.सी.": "K.C." };

let text = "राम के.सी. यज्ञ यज्ञेश्वर";
for (const [key, value] of Object.entries(commonNamesDict)) {
  // Regex: match the key, but ensure it's not preceded or followed by Devanagari characters
  // \u0900-\u097F is the Devanagari block.
  // We use lookbehind and lookahead. Lookbehind is supported in Node.js.
  
  // Escape regex specials in key just in case (like for "के.सी.")
  const escapedKey = key.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
  
  const regex = new RegExp(`(?<![\\u0900-\\u097F])${escapedKey}(?![\\u0900-\\u097F])`, 'g');
  text = text.replace(regex, value);
}
console.log(text);
