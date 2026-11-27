import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Search, Shield, Globe, Lock, BarChart3, Cpu, Check, Loader2,
  AlertTriangle, X, Info, Scan
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { scanApi } from '@/services/api';
import { normalizeUrl } from '@/lib/utils';
import type { ScanStep } from '@/types';

const SCAN_STEPS: ScanStep[] = [
  { id: 'validate', label: 'URL Validation & Normalization', status: 'pending' },
  { id: 'domain', label: 'Domain Inspection', status: 'pending' },
  { id: 'features', label: 'URL Feature Extraction', status: 'pending' },
  { id: 'ssl', label: 'Connection Security Analysis', status: 'pending' },
  { id: 'webpage', label: 'Webpage Characteristics Analysis', status: 'pending' },
  { id: 'ml', label: 'ML Model Evaluation', status: 'pending' },
  { id: 'risk', label: 'Risk Score Calculation', status: 'pending' },
  { id: 'report', label: 'Security Report Generation', status: 'pending' },
];

function StepIcon({ status }: { status: ScanStep['status'] }) {
  if (status === 'done') return <Check size={14} className="text-emerald-400" />;
  if (status === 'loading') return <Loader2 size={14} className="text-cyan-400 animate-spin" />;
  if (status === 'error') return <X size={14} className="text-rose-400" />;
  if (status === 'unavailable') return <Info size={14} className="text-slate-500" />;
  return <div className="w-3.5 h-3.5 rounded-full border border-white/20" />;
}

export default function ScanPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialUrl = (location.state as { url?: string })?.url ?? '';

  const [url, setUrl] = useState(initialUrl);
  const [inputUrl, setInputUrl] = useState(initialUrl);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');
  const [steps, setSteps] = useState<ScanStep[]>(SCAN_STEPS);

  // Auto-start scan if URL came from landing page
  useEffect(() => {
    if (initialUrl) {
      startScan(initialUrl);
    }
  }, []);

  const updateStep = (id: string, status: ScanStep['status']) => {
    setSteps(prev => prev.map(s => s.id === id ? { ...s, status } : s));
  };

  const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

  const startScan = async (targetUrl: string) => {
    const normalized = normalizeUrl(targetUrl);
    setUrl(normalized);
    setScanning(true);
    setError('');
    setSteps(SCAN_STEPS.map(s => ({ ...s, status: 'pending' })));

    try {
      // Animate step progression
      updateStep('validate', 'loading');
      await delay(400);
      updateStep('validate', 'done');

      updateStep('domain', 'loading');
      await delay(350);
      updateStep('domain', 'done');

      updateStep('features', 'loading');
      await delay(300);
      updateStep('features', 'done');

      updateStep('ssl', 'loading');

      // Actual scan API call happens concurrently
      const scanPromise = scanApi.submitScan(normalized);

      await delay(400);
      updateStep('ssl', 'done');
      updateStep('webpage', 'loading');

      await delay(600);
      updateStep('webpage', 'done');
      updateStep('ml', 'loading');

      await delay(500);
      updateStep('ml', 'done');
      updateStep('risk', 'loading');

      await delay(300);
      updateStep('risk', 'done');
      updateStep('report', 'loading');

      const result = await scanPromise;
      await delay(200);
      updateStep('report', 'done');

      setTimeout(() => {
        navigate(`/result/${result.id}`);
      }, 500);
    } catch (err: any) {
      const msg = err.response?.data?.message ?? 'Scan failed. Please check the URL and try again.';
      setError(msg);
      setScanning(false);
      setSteps(prev => prev.map(s => s.status === 'loading' ? { ...s, status: 'error' } : s));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUrl.trim()) { setError('Please enter a URL to analyze.'); return; }
    startScan(inputUrl);
  };

  return (
    <div className="min-h-screen flex flex-col bg-dark-900">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/5 border border-black/10 text-[#171C1C] text-xs font-medium mb-4">
            <Scan size={12} />
            Security Investigation Console
          </div>
          <h1 className="text-3xl font-bold text-slate-100 mb-2">Analyze a URL</h1>
          <p className="text-slate-400 text-sm">
            Submit any website URL for a multi-layer phishing risk assessment
          </p>
        </div>

        {/* URL Input Form */}
        {!scanning && (
          <form onSubmit={handleSubmit} className="glass-card p-6 mb-6 animate-fadeIn">
            <label className="block text-xs font-medium text-slate-400 mb-2">Target URL</label>
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Globe size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={inputUrl}
                  onChange={e => { setInputUrl(e.target.value); setError(''); }}
                  placeholder="https://example.com/login?redirect=..."
                  className="input-field pl-9"
                  autoComplete="off"
                  spellCheck="false"
                />
              </div>
              <button type="submit" className="btn-primary whitespace-nowrap">
                <Search size={15} />
                Analyze
              </button>
            </div>
            {error && (
              <div className="notice-text flex items-center gap-2 mt-3 text-sm text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg p-3">
                <AlertTriangle size={14} />
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
              {[
                { icon: Shield, text: 'SSRF Protected' },
                { icon: Lock, text: 'HTTPS Only' },
                { icon: BarChart3, text: 'Risk Scored 0–100' },
                { icon: Cpu, text: 'ML + Rules Engine' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2 text-xs text-slate-500">
                  <Icon size={13} className="text-cyan-500/60" />
                  {text}
                </div>
              ))}
            </div>

            <div className="notice-text mt-4 p-3 bg-black/5 border border-black/15 rounded-lg">
              <p className="text-xs text-slate-900/80 flex items-start gap-2">
                <AlertTriangle size={12} className="mt-0.5 flex-shrink-0" />
                Do not submit URLs containing authentication tokens, personal credentials, or private internal URLs. This service stores submitted URLs in scan history.
              </p>
            </div>
          </form>
        )}

        {/* Animated Scan Timeline */}
        {scanning && (
          <div className="glass-card p-6 mb-6 animate-fadeIn">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/15 flex items-center justify-center">
                <Scan size={16} className="text-cyan-400 animate-pulse" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-100">Security Investigation In Progress</p>
                <p className="text-xs text-slate-500 font-mono truncate mt-0.5">{url}</p>
              </div>
            </div>

            <div className="space-y-3">
              {steps.map((step, i) => (
                <div
                  key={step.id}
                  className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-300 ${
                    step.status === 'loading' ? 'bg-cyan-500/8 border border-cyan-500/20' :
                    step.status === 'done' ? 'bg-emerald-500/5 border border-emerald-500/10' :
                    step.status === 'error' ? 'bg-rose-500/8 border border-rose-500/20' :
                    'border border-white/5'
                  }`}
                >
                  <div className="w-6 h-6 rounded-full border border-white/10 flex items-center justify-center flex-shrink-0">
                    <StepIcon status={step.status} />
                  </div>
                  <span className={`text-sm ${
                    step.status === 'loading' ? 'text-cyan-400' :
                    step.status === 'done' ? 'text-slate-300' :
                    step.status === 'error' ? 'text-rose-400' :
                    'text-slate-600'
                  }`}>
                    {step.label}
                  </span>
                  {step.status === 'loading' && (
                    <div className="ml-auto">
                      <div className="h-1 w-24 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-cyan-500 rounded-full scanner-line" />
                      </div>
                    </div>
                  )}
                  {step.status === 'done' && (
                    <span className="ml-auto text-xs text-emerald-400/60">✓</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sample URLs */}
        {!scanning && (
          <div className="glass-card p-5">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Example Safe URLs to Try</p>
            <div className="space-y-2">
              {[
                'https://example.com',
                'https://www.wikipedia.org',
                'https://www.google.com',
              ].map(sample => (
                <button
                  key={sample}
                  onClick={() => { setInputUrl(sample); setError(''); }}
                  className="flex items-center gap-2 w-full text-left px-3 py-2 rounded-lg hover:bg-white/5 transition-all duration-200 group"
                >
                  <Globe size={13} className="text-slate-600 group-hover:text-cyan-400 transition-colors" />
                  <span className="text-sm font-mono text-slate-400 group-hover:text-slate-200">{sample}</span>
                </button>
              ))}
            </div>
            <p className="notice-text text-xs text-slate-600 mt-3">Note: Do not use real phishing URLs in production demos.</p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
