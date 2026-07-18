const fs = require('fs');
const ts = require('typescript');
const code = fs.readFileSync('src/lib/transliterator.ts', 'utf8');
const dictCode = fs.readFileSync('src/lib/dictionary.ts', 'utf8');
const res = ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS }});
const resDict = ts.transpileModule(dictCode, { compilerOptions: { module: ts.ModuleKind.CommonJS }});
fs.writeFileSync('test_trans.cjs', res.outputText);
fs.writeFileSync('test_dict.cjs', resDict.outputText);
// replace ./dictionary with ./test_dict.cjs in test_trans.cjs
let transCode = fs.readFileSync('test_trans.cjs', 'utf8');
transCode = transCode.replace('./dictionary', './test_dict.cjs');
fs.writeFileSync('test_trans.cjs', transCode);

const { transliterate } = require('./test_trans.cjs');
console.log('1:', transliterate("पौडेल"));
console.log('2:', transliterate("पौडेल "));
console.log('3:', transliterate("पौडेल\r"));
console.log('4:', transliterate("पौडेल."));
