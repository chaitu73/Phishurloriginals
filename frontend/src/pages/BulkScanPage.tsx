import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Download, FileSpreadsheet, ShieldAlert, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { scanApi } from '@/services/api';
import type { BulkScanResult } from '@/types';

const MAX_FILE_BYTES = 1_000_000;
const MAX_URLS = 25;

function parseCsvRows(csv: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let insideQuotes = false;

  for (let index = 0; index < csv.length; index += 1) {
    const character = csv[index];
    if (insideQuotes) {
      if (character === '"' && csv[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        insideQuotes = false;
      } else {
        field += character;
      }
    } else if (character === '"' && field.length === 0) {
      insideQuotes = true;
    } else if (character === ',') {
      row.push(field);
      field = '';
    } else if (character === '\n' || character === '\r') {
      row.push(field);
      if (row.some(cell => cell.trim())) rows.push(row);
      row = [];
      field = '';
      if (character === '\r' && csv[index + 1] === '\n') index += 1;
    } else {
      field += character;
    }
  }

  if (insideQuotes) throw new Error('The CSV contains an unclosed quoted field.');
  row.push(field);
  if (row.some(cell => cell.trim())) rows.push(row);
  return rows;
}

function parseUrls(csv: string): string[] {
  const rows = parseCsvRows(csv);
  if (rows.length === 0) throw new Error('The CSV does not contain any URLs.');

  const header = rows[0].map(cell => cell.trim().replace(/^\uFEFF/, '').toLowerCase());
  const urlColumn = header.indexOf('url');
  const hasHeader = urlColumn >= 0;
  const columnIndex = hasHeader ? urlColumn : 0;
  const urls = Array.from(new Set(rows.slice(hasHeader ? 1 : 0)
    .map(row => row[columnIndex]?.trim())
    .filter((url): url is string => Boolean(url))));

  if (urls.length === 0) throw new Error('The CSV does not contain any values in its URL column.');
  if (urls.length > MAX_URLS) throw new Error(`Upload no more than ${MAX_URLS} URLs at a time.`);
  return urls;
}

function csvCell(value: string) {
  const safeValue = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safeValue.replace(/"/g, '""')}"`;
}

function downloadResults(results: BulkScanResult[]) {
  const headers = ['URL', 'Domain', 'Prediction', 'Phishing Probability', 'Model Version', 'Message'];
  const rows = results.map(result => [
    result.url,
    result.domain ?? '',
    result.prediction,
    result.probability == null ? '' : `${(result.probability * 100).toFixed(1)}%`,
    result.modelVersion ?? '',
    result.message,
  ]);
  const csv = [headers, ...rows].map(row => row.map(csvCell).join(',')).join('\r\n');
  const objectUrl = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = 'phishurloriginals_bulk_triage.csv';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
}

export default function BulkScanPage() {
  const [urls, setUrls] = useState<string[]>([]);
  const [results, setResults] = useState<BulkScanResult[]>([]);
  const [fileName, setFileName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setResults([]);
    setUrls([]);
    setError('');
    setFileName(file?.name ?? '');
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setError('Choose a .csv file.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError('The CSV must be 1 MB or smaller.');
      return;
    }

    try {
      setUrls(parseUrls(await file.text()));
    } catch (fileError) {
      setError(fileError instanceof Error ? fileError.message : 'The CSV could not be read.');
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (urls.length === 0 || loading) return;

    setLoading(true);
    setError('');
    try {
      setResults(await scanApi.classifyBulk(urls));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Bulk classification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-dark-900">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-7">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#171C1C]/15 bg-[#171C1C]/5 px-3 py-1.5 text-xs font-medium text-[#171C1C]">
            <FileSpreadsheet size={14} />
            Bulk URL Triage
          </div>
          <h1 className="text-3xl font-semibold text-slate-100">Classify URLs from CSV</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Upload a CSV with a <code className="font-mono text-slate-700">URL</code> column, or a single URL per row.
            Each batch supports up to {MAX_URLS} unique URLs.
          </p>
        </div>

        <div className="notice-text mb-5 flex items-start gap-3 rounded-xl border border-[#171C1C]/15 bg-[#171C1C]/5 p-4 text-sm">
          <ShieldAlert className="mt-0.5 flex-shrink-0" size={18} />
          <p>
            This is a passive URL-structure and ML check only. It does not contact submitted websites,
            perform DNS/TLS checks, save results to scan history, or replace a full single-URL scan.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="glass-card mb-6 p-5 sm:p-6">
          <label htmlFor="bulk-csv" className="mb-2 block text-sm font-medium text-slate-300">CSV file</label>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              id="bulk-csv"
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="block w-full text-sm text-slate-400 file:mr-4 file:rounded-lg file:border-0 file:bg-[#171C1C] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[#E4EBD2] hover:file:bg-[#171C1C]/90"
            />
            <button type="submit" disabled={!urls.length || loading} className="btn-primary whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50">
              <Upload size={15} />
              {loading ? 'Classifying…' : `Classify ${urls.length || ''} URLs`}
            </button>
          </div>
          {fileName && <p className="mt-2 text-xs text-slate-500">{fileName} · {urls.length} URL(s) ready</p>}
          {error && <p role="alert" className="mt-3 rounded-lg border border-[#171C1C]/20 bg-[#171C1C]/5 p-3 text-sm text-[#171C1C]">{error}</p>}
        </form>

        {results.length > 0 && (
          <section className="glass-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#171C1C]/10 px-5 py-4">
              <div>
                <h2 className="font-semibold text-slate-100">Triage results</h2>
                <p className="mt-1 text-xs text-slate-500">{results.length} URL(s) processed</p>
              </div>
              <button type="button" onClick={() => downloadResults(results)} className="btn-secondary text-xs">
                <Download size={14} />
                Download CSV
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="bg-[#171C1C]/5 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">URL</th>
                    <th className="px-4 py-3">Prediction</th>
                    <th className="px-4 py-3">Phishing probability</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#171C1C]/10">
                  {results.map((result, index) => (
                    <tr key={`${result.url}-${index}`} className="align-top">
                      <td className="max-w-md break-all px-5 py-3 font-mono text-xs text-slate-300">{result.url}</td>
                      <td className="px-4 py-3 font-semibold text-slate-100">{result.prediction}</td>
                      <td className="px-4 py-3 text-slate-300">
                        {result.probability == null ? '—' : `${(result.probability * 100).toFixed(1)}%`}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">{result.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <p className="mt-5 text-sm text-slate-500">
          Need a full security assessment? <Link to="/scan" className="font-semibold text-[#171C1C] underline underline-offset-4">Analyze one URL</Link>.
        </p>
      </main>
      <Footer />
    </div>
  );
}
