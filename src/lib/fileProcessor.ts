import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { transliterate } from './transliterator';

export interface ProcessingResult {
  data: any[];
  headers: string[];
}

export async function processFile(
  file: File,
  onProgress: (progress: number) => void,
  options?: { gyaVariant?: 'gya' | 'jnya'; customDictionary?: Record<string, string>; casing?: 'title' | 'lower' | 'upper' }
): Promise<ProcessingResult> {
  return new Promise((resolve, reject) => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    
    if (extension === 'csv') {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: async (results) => {
          try {
            const data = results.data as any[];
            const processed = await processBatch(data, onProgress, options);
            // Collect original and new headers
            let headers: string[] = [];
            if (processed.length > 0) {
              headers = Object.keys(processed[0]);
            }
            resolve({ data: processed, headers });
          } catch (err) {
            reject(err);
          }
        },
        error: (error) => {
          reject(error);
        }
      });
    } else if (extension === 'xlsx' || extension === 'xls') {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];
          
          const processed = await processBatch(jsonData, onProgress, options);
          let headers: string[] = [];
          if (processed.length > 0) {
            headers = Object.keys(processed[0]);
          }
          resolve({ data: processed, headers });
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = (error) => reject(error);
      reader.readAsArrayBuffer(file);
    } else {
      reject(new Error("Unsupported file format. Please upload CSV or Excel files."));
    }
  });
}

async function processBatch(data: any[], onProgress: (p: number) => void, options?: { gyaVariant?: 'gya' | 'jnya'; customDictionary?: Record<string, string>; casing?: 'title' | 'lower' | 'upper' }): Promise<any[]> {
  const processed = [];
  const total = data.length;
  const chunkSize = 250;
  
  for (let i = 0; i < total; i += chunkSize) {
    const chunk = data.slice(i, i + chunkSize);
    
    for (let row of chunk) {
      const newRow: any = { ...row };
      for (const key in row) {
        if (typeof row[key] === 'string') {
          // Check if text contains Devanagari characters
          if (/[\u0900-\u097F]/.test(row[key])) {
             const romanized = transliterate(row[key], options);
             newRow[`Romanized_${key}`] = romanized;
          }
        }
      }
      processed.push(newRow);
    }
    
    const currentProgress = Math.min(100, Math.round(((i + chunkSize) / total) * 100));
    onProgress(currentProgress);
    
    // Yield to the main thread so the UI can update the progress bar
    await new Promise(resolve => setTimeout(resolve, 0));
  }
  
  return processed;
}

export function generateDownloadableFile(data: any[], fileName: string, isCsv: boolean) {
  if (isCsv) {
    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    triggerDownload(blob, `translated_${fileName}`);
  } else {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Translated");
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    triggerDownload(blob, `translated_${fileName}`);
  }
}

function triggerDownload(blob: Blob, fileName: string) {
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
