import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UploadCloud, FileSpreadsheet, FileText, CheckCircle2, Download, AlertCircle, RefreshCw, Copy, Check, Plus, Trash2, Settings2 } from 'lucide-react';
import { processFile, generateDownloadableFile, ProcessingResult } from './lib/fileProcessor';
import { transliterate } from './lib/transliterator';

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Quick Translate State
  const [quickInput, setQuickInput] = useState('');
  const [quickOutput, setQuickOutput] = useState('');
  const [copied, setCopied] = useState(false);
  const [gyaVariant, setGyaVariant] = useState<'gya' | 'jnya'>('gya');

  // Custom Dictionary State
  const [customDictionary, setCustomDictionary] = useState<Record<string, string>>({});
  const [newNep, setNewNep] = useState('');
  const [newEng, setNewEng] = useState('');
  
  // Casing State
  const [casing, setCasing] = useState<'title' | 'lower' | 'upper'>('title');

  const handleAddCustom = () => {
    if (newNep.trim() && newEng.trim()) {
      setCustomDictionary(prev => ({...prev, [newNep.trim()]: newEng.trim()}));
      setNewNep('');
      setNewEng('');
    }
  };

  const handleRemoveCustom = (key: string) => {
    setCustomDictionary(prev => {
      const next = {...prev};
      delete next[key];
      return next;
    });
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setQuickOutput(transliterate(quickInput, { gyaVariant, customDictionary, casing }));
  }, [quickInput, gyaVariant, customDictionary, casing]);

  const handleCopy = () => {
    if (quickOutput) {
      navigator.clipboard.writeText(quickOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    setError(null);
    setResult(null);
    setProgress(0);
    const ext = selectedFile.name.split('.').pop()?.toLowerCase();
    if (ext === 'csv' || ext === 'xlsx' || ext === 'xls') {
      setFile(selectedFile);
    } else {
      setError("Please upload a valid CSV or Excel (.xlsx, .xls) file.");
    }
  };

  const startProcessing = async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    
    try {
      const processedData = await processFile(file, (p) => setProgress(p), { gyaVariant, customDictionary, casing });
      setResult(processedData);
    } catch (err: any) {
      setError(err.message || "An error occurred during processing.");
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    // If a file was already successfully processed, re-process it automatically when settings change
    if (file && result && !isProcessing) {
      startProcessing();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gyaVariant, casing, customDictionary]);

  const handleDownload = () => {
    if (!file || !result) return;
    const isCsv = file.name.toLowerCase().endsWith('.csv');
    generateDownloadableFile(result.data, file.name, isCsv);
  };

  const reset = () => {
    setFile(null);
    setResult(null);
    setProgress(0);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFCF0] text-[#1D1D1B] font-sans selection:bg-[#FFE66D] selection:text-[#1D1D1B] flex flex-col">
      <div className="max-w-6xl mx-auto px-6 py-12 flex-grow w-full">
        
        {/* Header */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-12 bg-white p-6 rounded-3xl shadow-[8px_8px_0px_#FF6B6B] border-2 border-[#1D1D1B] gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-[#4ECDC4] rounded-2xl flex items-center justify-center border-2 border-[#1D1D1B] shadow-[4px_4px_0px_#1D1D1B] shrink-0">
              <span className="text-2xl font-black text-white">N</span>
            </div>
            <div>
              <h1 className="text-3xl font-black uppercase tracking-tight leading-none text-[#1D1D1B] mb-1">
                NepaRomanizer
              </h1>
              <p className="text-sm font-bold text-[#FF6B6B] uppercase">
                Offline Local Translation
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-4 items-center justify-end">
            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border-2 border-[#1D1D1B] shadow-[2px_2px_0px_#1D1D1B]">
              <span className="text-[10px] sm:text-xs font-black uppercase text-gray-500">Case:</span>
              <div className="flex gap-1">
                <button onClick={() => setCasing('title')} className={`text-[10px] sm:text-xs font-black uppercase px-2 py-1 rounded transition-colors ${casing === 'title' ? 'bg-[#1D1D1B] text-white' : 'text-gray-500 hover:bg-gray-100'}`}>Title</button>
                <button onClick={() => setCasing('upper')} className={`text-[10px] sm:text-xs font-black uppercase px-2 py-1 rounded transition-colors ${casing === 'upper' ? 'bg-[#1D1D1B] text-white' : 'text-gray-500 hover:bg-gray-100'}`}>Upper</button>
                <button onClick={() => setCasing('lower')} className={`text-[10px] sm:text-xs font-black uppercase px-2 py-1 rounded transition-colors ${casing === 'lower' ? 'bg-[#1D1D1B] text-white' : 'text-gray-500 hover:bg-gray-100'}`}>Lower</button>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border-2 border-[#1D1D1B] shadow-[2px_2px_0px_#1D1D1B]">
              <span className="text-[10px] sm:text-xs font-black uppercase text-gray-500">ज्ञ =</span>
              <div className="flex gap-1">
                <button
                  onClick={() => setGyaVariant('gya')}
                  className={`text-[10px] sm:text-xs font-black uppercase px-2 py-1 rounded transition-colors ${gyaVariant === 'gya' ? 'bg-[#FF6B6B] text-white' : 'text-gray-500 hover:bg-gray-100'}`}
                >
                  Gya
                </button>
                <button
                  onClick={() => setGyaVariant('jnya')}
                  className={`text-[10px] sm:text-xs font-black uppercase px-2 py-1 rounded transition-colors ${gyaVariant === 'jnya' ? 'bg-[#FF6B6B] text-white' : 'text-gray-500 hover:bg-gray-100'}`}
                >
                  Jny
                </button>
              </div>
            </div>
            
            <div className="px-4 py-2 bg-[#FFE66D] border-2 border-[#1D1D1B] rounded-full text-[10px] sm:text-xs font-black uppercase flex items-center gap-2 whitespace-nowrap shadow-[2px_2px_0px_#1D1D1B]">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span> Offline Mode
            </div>
          </div>
        </header>

        {/* Main Content Grid */}
        <main className="grid grid-cols-1 md:grid-cols-12 gap-8 flex-grow">
          
          {/* Left Column: Single Translation */}
          <section className="md:col-span-5 flex flex-col gap-6">
            <div className="bg-white p-8 rounded-3xl border-2 border-[#1D1D1B] shadow-[8px_8px_0px_#4ECDC4] flex-grow flex flex-col">
              <h2 className="text-xl font-black mb-6 flex items-center gap-2 text-[#1D1D1B]">
                <span className="w-8 h-8 rounded-lg bg-[#FF6B6B] flex items-center justify-center text-white text-xs">01</span>
                Quick Translate
              </h2>
              
              <div className="space-y-4 flex-grow flex flex-col justify-center">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase text-gray-500">Nepali Input</label>
                  <input 
                    type="text" 
                    placeholder="नाम यहाँ लेख्नुहोस्..." 
                    value={quickInput}
                    onChange={(e) => setQuickInput(e.target.value)}
                    className="w-full p-4 bg-[#F7F7F7] border-2 border-gray-200 rounded-2xl text-xl font-bold focus:border-[#4ECDC4] focus:outline-none transition-colors"
                  />
                </div>
                
                <div className="flex justify-center py-2">
                  <div className="w-10 h-10 rounded-full bg-[#1D1D1B] flex items-center justify-center text-white shadow-[4px_4px_0px_#FFE66D]">
                    ↓
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase text-gray-500">Romanized Result</label>
                  <div className="w-full p-4 bg-[#E0F9F8] border-2 border-[#4ECDC4] rounded-2xl text-xl font-bold text-[#1D1D1B] min-h-[64px] flex items-center">
                    {quickOutput || <span className="opacity-50">Translation will appear here</span>}
                  </div>
                </div>
                
                <button 
                  onClick={handleCopy}
                  disabled={!quickOutput}
                  className={`w-full mt-4 py-4 font-black rounded-2xl border-2 border-[#1D1D1B] shadow-[4px_4px_0px_#1D1D1B] transition-transform flex items-center justify-center gap-2
                    ${quickOutput ? 'bg-[#FF6B6B] text-white hover:translate-y-[-2px] cursor-pointer' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                >
                  {copied ? <><Check className="w-5 h-5"/> COPIED!</> : <><Copy className="w-5 h-5"/> COPY TO CLIPBOARD</>}
                </button>
              </div>
            </div>

            <div className="bg-white p-8 rounded-3xl border-2 border-[#1D1D1B] shadow-[8px_8px_0px_#FFE66D] flex flex-col">
              <h2 className="text-xl font-black mb-6 flex items-center gap-2 text-[#1D1D1B]">
                <span className="w-8 h-8 rounded-lg bg-[#4ECDC4] flex items-center justify-center text-white text-xs">
                  <Settings2 className="w-4 h-4" />
                </span>
                Custom Overrides
              </h2>
              
              <div className="space-y-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Nepali (e.g. राम)"
                    value={newNep}
                    onChange={(e) => setNewNep(e.target.value)}
                    className="flex-1 min-w-0 p-3 bg-[#F7F7F7] border-2 border-gray-200 rounded-xl text-sm font-bold focus:border-[#4ECDC4] focus:outline-none transition-colors"
                  />
                  <input
                    type="text"
                    placeholder="English (e.g. Rama)"
                    value={newEng}
                    onChange={(e) => setNewEng(e.target.value)}
                    className="flex-1 min-w-0 p-3 bg-[#F7F7F7] border-2 border-gray-200 rounded-xl text-sm font-bold focus:border-[#4ECDC4] focus:outline-none transition-colors"
                  />
                  <button
                    onClick={handleAddCustom}
                    disabled={!newNep.trim() || !newEng.trim()}
                    className="p-3 bg-[#1D1D1B] text-white rounded-xl border-2 border-[#1D1D1B] hover:bg-[#FF6B6B] hover:border-[#FF6B6B] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shrink-0"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>

                {Object.keys(customDictionary).length > 0 ? (
                  <div className="mt-4 flex flex-col gap-2 max-h-[150px] overflow-y-auto pr-2 custom-scrollbar">
                    {Object.entries(customDictionary).map(([nep, eng]) => (
                      <div key={nep} className="flex items-center justify-between p-3 bg-[#E0F9F8] border-2 border-[#4ECDC4] rounded-xl">
                        <div className="flex items-center gap-3 overflow-hidden">
                          <span className="font-bold text-[#1D1D1B] truncate">{nep}</span>
                          <span className="text-[#1D1D1B] opacity-50 text-xs">→</span>
                          <span className="font-bold text-[#4ECDC4] truncate">{eng}</span>
                        </div>
                        <button
                          onClick={() => handleRemoveCustom(nep)}
                          className="text-[#FF6B6B] hover:text-red-700 transition-colors p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-4 p-4 text-center border-2 border-dashed border-gray-200 rounded-xl text-xs font-bold text-gray-400">
                    No custom overrides defined yet.
                  </div>
                )}
              </div>
            </div>
            
            <div className="bg-[#FFE66D] p-6 rounded-3xl border-2 border-[#1D1D1B] flex items-center gap-4">
              <div className="p-3 bg-white border-2 border-[#1D1D1B] rounded-2xl shrink-0">
                🔒
              </div>
              <div>
                <h3 className="font-black text-sm uppercase">Privacy Guard</h3>
                <p className="text-xs font-bold opacity-70">All processing occurs locally. No data leaves your computer.</p>
              </div>
            </div>
          </section>

          {/* Right Column: Batch Processing */}
          <section className="md:col-span-7 flex flex-col gap-6">
            <div className="bg-white rounded-3xl shadow-[8px_8px_0px_#FFE66D] border-2 border-[#1D1D1B] overflow-hidden flex flex-col flex-grow">
              
              <div className="p-8 pb-4 border-b-2 border-gray-100">
                <h2 className="text-xl font-black flex items-center gap-2 text-[#1D1D1B]">
                  <span className="w-8 h-8 rounded-lg bg-[#4ECDC4] flex items-center justify-center text-white text-xs">02</span>
                  Batch File Processing
                </h2>
              </div>

              <div className="relative flex-grow flex flex-col">
                <AnimatePresence mode="wait">
                  {!result && !isProcessing && (
                    <motion.div
                      key="upload"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="p-8 sm:p-12 flex flex-col flex-grow"
                    >
                      <div 
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                        className={`border-4 border-dashed rounded-3xl p-10 text-center transition-colors flex-grow flex flex-col items-center justify-center min-h-[300px]
                          ${file ? 'border-[#1D1D1B] bg-white' : 'border-[#4ECDC4] bg-[#F0FFFE] hover:bg-[#E0F9F8]'}`}
                      >
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileSelect}
                          accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                          className="hidden"
                          id="file-upload"
                        />
                        
                        {file ? (
                          <div className="flex flex-col items-center">
                            <div className="w-16 h-16 bg-[#FFE66D] border-2 border-[#1D1D1B] shadow-[4px_4px_0px_#1D1D1B] rounded-2xl flex items-center justify-center mb-6">
                              {file.name.endsWith('.csv') ? (
                                <FileText className="w-8 h-8 text-[#1D1D1B]" />
                              ) : (
                                <FileSpreadsheet className="w-8 h-8 text-[#1D1D1B]" />
                              )}
                            </div>
                            <h3 className="text-xl font-black uppercase text-[#1D1D1B] mb-2">{file.name}</h3>
                            <p className="text-gray-500 font-bold text-sm mb-8">
                              {(file.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                            <div className="flex gap-4">
                              <button
                                onClick={reset}
                                className="px-6 py-3 text-xs font-black uppercase text-[#1D1D1B] bg-white hover:bg-gray-50 rounded-xl transition-transform border-2 border-[#1D1D1B] shadow-[4px_4px_0px_#1D1D1B] hover:translate-y-[-2px]"
                              >
                                Change File
                              </button>
                              <button
                                onClick={startProcessing}
                                className="px-6 py-3 text-xs font-black uppercase text-white bg-[#FF6B6B] rounded-xl transition-transform border-2 border-[#1D1D1B] shadow-[4px_4px_0px_#1D1D1B] hover:translate-y-[-2px] flex items-center gap-2"
                              >
                                <RefreshCw className="w-4 h-4" />
                                Process Batch
                              </button>
                            </div>
                          </div>
                        ) : (
                          <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center w-full">
                            <div className="text-5xl mb-4">📄</div>
                            <h3 className="text-xl font-black uppercase text-[#1D1D1B] mb-2">Drop Excel or CSV here</h3>
                            <p className="text-sm font-bold text-gray-500 mb-8">
                              Support for .xlsx, .xls, .csv files
                            </p>
                            <span className="px-8 py-3 text-sm font-black uppercase text-[#1D1D1B] bg-white border-2 border-[#1D1D1B] rounded-xl shadow-[4px_4px_0px_#1D1D1B] hover:translate-y-[-2px] transition-transform">
                              Browse Files
                            </span>
                          </label>
                        )}
                      </div>

                      {error && (
                        <div className="mt-6 p-4 bg-[#FFE66D] text-[#1D1D1B] rounded-2xl flex items-start gap-3 border-2 border-[#1D1D1B] shadow-[4px_4px_0px_#1D1D1B]">
                          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                          <p className="text-sm font-bold">{error}</p>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {isProcessing && (
                    <motion.div
                      key="processing"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="p-12 text-center flex flex-col justify-center min-h-[400px]"
                    >
                      <div className="max-w-md mx-auto w-full">
                        <RefreshCw className="w-12 h-12 text-[#FF6B6B] animate-spin mx-auto mb-6" />
                        <h3 className="text-xl font-black uppercase text-[#1D1D1B] mb-2">Processing Document</h3>
                        <p className="text-gray-500 font-bold text-sm mb-10">
                          Applying offline NLP dictionary rules...
                        </p>
                        
                        {/* Progress Bar */}
                        <div className="flex justify-between items-end mb-2">
                          <div className="text-left">
                            <h4 className="font-black text-sm uppercase text-[#1D1D1B] truncate max-w-[200px]">{file?.name}</h4>
                          </div>
                          <span className="font-black text-[#4ECDC4]">{progress}%</span>
                        </div>
                        <div className="w-full h-6 bg-[#F0F0F0] rounded-full border-2 border-[#1D1D1B] overflow-hidden mb-2">
                          <motion.div 
                            className="h-full bg-[#4ECDC4]"
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            transition={{ ease: "linear", duration: 0.2 }}
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {result && !isProcessing && (
                    <motion.div
                      key="result"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="p-10 text-center flex flex-col justify-center min-h-[400px]"
                    >
                      <div className="w-16 h-16 bg-[#FFE66D] border-2 border-[#1D1D1B] shadow-[4px_4px_0px_#1D1D1B] rounded-2xl flex items-center justify-center mx-auto mb-8 text-3xl">
                        🎉
                      </div>
                      <h3 className="text-2xl font-black uppercase text-[#1D1D1B] mb-4">Processing Complete</h3>
                      <p className="text-gray-600 font-bold mb-10 max-w-md mx-auto leading-relaxed">
                        Successfully analyzed and romanized {result.data.length.toLocaleString()} rows. 
                        A new column starting with <strong className="text-[#FF6B6B]">Romanized_</strong> has been appended.
                      </p>

                      <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                        <button
                          onClick={handleDownload}
                          className="w-full sm:w-auto px-8 py-4 text-xs font-black uppercase text-white bg-[#4ECDC4] rounded-xl transition-transform border-2 border-[#1D1D1B] shadow-[4px_4px_0px_#1D1D1B] hover:translate-y-[-2px] flex items-center justify-center gap-2"
                        >
                          <Download className="w-5 h-5" />
                          Save to Device
                        </button>
                      </div>

                      <div className="mt-12 pt-8 border-t-2 border-dashed border-gray-200">
                        <button
                          onClick={reset}
                          className="text-xs font-black uppercase text-[#FF6B6B] hover:underline flex items-center justify-center gap-2 mx-auto transition-colors"
                        >
                          <RefreshCw className="w-4 h-4" />
                          Process another file
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </section>
        </main>

        {/* Footer Decorative Element */}
        <footer className="mt-12 mb-4 flex justify-center">
          <div className="flex flex-wrap justify-center gap-4 sm:gap-8 text-[10px] font-black uppercase tracking-[0.2em] opacity-30 text-[#1D1D1B]">
            <span>Local NLP Engine</span>
            <span>•</span>
            <span>Zero Internet Required</span>
            <span>•</span>
            <span>Enterprise Secure</span>
          </div>
        </footer>

      </div>
    </div>
  );
}
