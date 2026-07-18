const commonNamesDict = { "के.सी.": "K.C.", "यज्ञ": "Yagya" };

function transliterate(text) {
  let result = text;
  
  // replace custom dictionary first if any
  
  // replace common dictionary
  for (const [key, value] of Object.entries(commonNamesDict)) {
    // we need to be careful with word boundaries if it's english, 
    // but for devanagari we can just do global replace since space is obvious.
    // However, if we just do global replace without boundary, we might replace parts of words.
    // e.g. "यज्ञ" in "यज्ञेश्वर" -> "Yagyaेश्वर".
    // Wait, Devanagari doesn't have \b boundaries in JS regex! \b only works for [a-zA-Z0-9_].
    
    // Instead of string replacement, maybe we can match it during splitting?
  }
}
