const fs = require('fs');
const ts = require('typescript');
const code = fs.readFileSync('src/lib/transliterator.ts', 'utf8');
const result = ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS }});
fs.writeFileSync('test_trans.js', result.outputText);
const { transliterate } = require('./test_trans.js');
console.log(transliterate("पौडेल"));
console.log(transliterate("पौडेल "));
console.log(transliterate("पौडेल."));
