import { useState } from 'react';
import { Globe, AlertTriangle, ArrowRight, GitCompare, Info } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { scanApi } from '@/services/api';
import { ClassificationBadge, RiskScoreBar, LoadingSpinner } from '@/components/ui';
import { normalizeUrl, truncateUrl } from '@/lib/utils';
import type { CompareResult } from '@/types';

function CompareColumn({ label, scan }: { label: string; scan: CompareResult['scanA'] }) {
  return (
    <div className="flex-1 space-y-4">
      <div className="glass-card p-4">
        <p className="text-xs text-slate-500 mb-1 font-mono truncate">{truncateUrl(scan.url, 45)}</p>
        <p className="text-slate-300 font-semibold text-sm">{scan.domain}</p>
      </div>

      <div className="glass-card p-4">
        <p className="text-xs text-slate-500 mb-2">Classification</p>
        <ClassificationBadge value={scan.classification} />
      </div>

      <div className="glass-card p-4">
        <RiskScoreBar score={scan.riskScore} />
      </div>

      <div className="glass-card p-4">
        <p className="text-xs text-slate-500 mb-1">Detection Confidence</p>
        <p className="text-xl font-bold text-cyan-400">{Math.round((scan.confidence ?? 0.5) * 100)}%</p>
      </div>

      <div className="glass-card p-4">
        <p className="text-xs text-slate-500 mb-2">HTTPS</p>
        <p className={`text-sm font-semibold ${scan.connectionSecurity?.httpsEnabled ? 'text-emerald-400' : 'text-rose-400'}`}>
          {scan.connectionSecurity?.httpsEnabled ? '✓ Enabled' : '✗ Disabled'}
        </p>
      </div>

      <div className="glass-card p-4">
        <p className="text-xs text-slate-500 mb-2">Subdomains</p>
        <p className="text-sm font-semibold text-slate-200">{scan.urlFeatures?.subdomainCount ?? 0}</p>
      </div>

      <div className="glass-card p-4">
        <p className="text-xs text-slate-500 mb-2">Password Form</p>
        <p className={`text-sm font-semibold ${scan.websiteAnalysis?.hasPasswordField ? 'text-rose-400' : 'text-slate-400'}`}>
          {scan.websiteAnalysis?.hasPasswordField ? '⚠ Detected' : 'Not detected'}
        </p>
      </div>

      <div className="glass-card p-4">
        <p className="text-xs text-slate-500 mb-2">Critical Signals</p>
        <p className="text-2xl font-bold text-rose-400">{scan.criticalSignals?.length ?? 0}</p>
      </div>

      <div className="glass-card p-4">
        <p className="text-xs text-slate-500 mb-2">ML Prediction</p>
        <p className="text-sm font-semibold text-slate-200">{scan.mlAnalysis?.prediction ?? '—'}</p>
        <p className="text-xs text-slate-500">Prob: {Math.round((scan.mlAnalysis?.probability ?? 0) * 100)}%</p>
      </div>
    </div>
  );
}

export default function ComparePage() {
  const [urlA, setUrlA] = useState('');
  const [urlB, setUrlB] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CompareResult | null>(null);
  const [error, setError] = useState('');

  const handleCompare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlA.trim() || !urlB.trim()) { setError('Both URLs are required.'); return; }
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const r = await scanApi.compareUrls(normalizeUrl(urlA), normalizeUrl(urlB));
      setResult(r);
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Comparison failed. Check both URLs and retry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-dark-900">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/5 border border-black/10 text-[#171C1C] text-xs font-medium mb-4">
            <GitCompare size={12} />
            Side-by-Side Comparison
          </div>
          <h1 className="text-2xl font-bold text-slate-100 mb-2">Compare Two URLs</h1>
          <p className="text-slate-400 text-sm">Analyze and compare the security risk of two websites simultaneously</p>
        </div>

        {/* Input Form */}
        <form onSubmit={handleCompare} className="glass-card p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">URL A</label>
              <div className="relative">
                <Globe size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  value={urlA}
                  onChange={e => setUrlA(e.target.value)}
                  placeholder="https://site-a.com"
                  className="input-field pl-9"
                  autoComplete="off"
                  spellCheck="false"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">URL B</label>
              <div className="relative">
                <Globe size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  value={urlB}
                  onChange={e => setUrlB(e.target.value)}
                  placeholder="https://site-b.com"
                  className="input-field pl-9"
                  autoComplete="off"
                  spellCheck="false"
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="notice-text flex items-center gap-2 mb-3 text-sm text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg p-3">
              <AlertTriangle size={14} />
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 disabled:opacity-60">
            {loading ? <LoadingSpinner size={16} /> : <GitCompare size={16} />}
            {loading ? 'Analyzing both URLs...' : 'Compare URLs'}
          </button>
        </form>

        {/* Comparison Results */}
        {result && (
          <div className="animate-fadeIn">
            {/* Summary Banner */}
            <div className="notice-text glass-card p-4 mb-6 bg-blue-500/5 border border-blue-500/15">
              <div className="flex items-start gap-2">
                <Info size={14} className="text-blue-400 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-blue-300/80">{result.comparisonSummary}</p>
              </div>
            </div>

            {/* Comparison Grid */}
            <div className="mb-4">
              <div className="grid grid-cols-2 gap-6 mb-2">
                <p className="text-sm font-semibold text-slate-300 text-center">URL A</p>
                <p className="text-sm font-semibold text-slate-300 text-center">URL B</p>
              </div>
              <div className="flex gap-6">
                <CompareColumn label="URL A" scan={result.scanA} />
                <div className="w-px bg-white/10 mx-2" />
                <CompareColumn label="URL B" scan={result.scanB} />
              </div>
            </div>

            {/* Important disclaimer */}
            <div className="notice-text glass-card p-4 mt-4 border-black/20 bg-black/5">
              <p className="text-xs text-slate-900/80 flex items-start gap-2">
                <AlertTriangle size={12} className="mt-0.5 flex-shrink-0" />
                A lower risk score does not guarantee absolute safety. Always independently verify websites before submitting any personal or financial information.
              </p>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
