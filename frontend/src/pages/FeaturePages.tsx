import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle, BarChart3, BrainCircuit, Globe2, QrCode,
  Search, ShieldCheck, Upload,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ClassificationBadge, LoadingSpinner } from '@/components/ui';
import { dashboardApi, scanApi } from '@/services/api';
import type { DashboardStats, ScanResult } from '@/types';

type FeaturePage = 'qr' | 'domain' | 'explainability' | 'analytics' | 'alerts';

const PAGE_CONTENT = {
  qr: { title: 'QR Scanner', description: 'Decode a QR image and inspect the embedded URL before opening it.', icon: QrCode },
  domain: { title: 'Domain Intelligence', description: 'Review domain, DNS, certificate, and reputation information.', icon: Globe2 },
  explainability: { title: 'AI Explainability', description: 'Understand which signals influenced a URL classification.', icon: BrainCircuit },
  analytics: { title: 'Analytics', description: 'Model performance and URL scan analytics.', icon: BarChart3 },
  alerts: { title: 'Threat Alerts', description: 'Review suspicious and phishing detections that need attention.', icon: AlertTriangle },
};

export default function FeaturePages({ page }: { page: FeaturePage }) {
  const content = PAGE_CONTENT[page];
  const Icon = content.icon;
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ScanResult | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [history, setHistory] = useState<ScanResult[]>([]);

  useEffect(() => {
    if (page === 'analytics') {
      dashboardApi.getStats().then(setStats).catch(() => setError('Analytics could not be loaded.'));
    }
    if (page === 'alerts' || page === 'explainability') {
      scanApi.getUserScans({ page: 0, size: 20 })
        .then(data => setHistory(data.content))
        .catch(() => setError('Scan records could not be loaded.'));
    }
  }, [page]);

  const runAnalysis = async (event: FormEvent) => {
    event.preventDefault();
    if (!input.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      setResult(await scanApi.submitScan(input.trim()));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleQrFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    const detector = 'BarcodeDetector' in window
      ? new (window as Window & typeof globalThis & { BarcodeDetector: new (options?: { formats: string[] }) => { detect: (image: ImageBitmapSource) => Promise<Array<{ rawValue: string }>> } }).BarcodeDetector({ formats: ['qr_code'] })
      : null;
    if (!detector) {
      setError('QR decoding is not supported in this browser. Paste the QR destination URL instead.');
      return;
    }
    try {
      setLoading(true);
      const bitmap = await createImageBitmap(file);
      const codes = await detector.detect(bitmap);
      if (!codes.length) throw new Error('No QR code was found in the selected image.');
      setInput(codes[0].rawValue);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'The QR code could not be decoded.');
    } finally {
      setLoading(false);
    }
  };

  const showsScanner = page === 'qr' || page === 'domain';
  const alertHistory = history.filter(item => item.classification === 'PHISHING' || item.classification === 'SUSPICIOUS');

  return (
    <div className="min-h-screen flex flex-col bg-[#E4EBD2] text-[#171C1C]">
      <Navbar variant="warm" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8">
        <div className="mb-8 flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#171C1C] text-[#E4EBD2]">
            <Icon size={22} />
          </div>
          <div>
            <h1 className="text-3xl font-semibold">{content.title}</h1>
            <p className="mt-2 text-sm text-[#171C1C]/70">{content.description}</p>
          </div>
        </div>

        {showsScanner && (
          <section className="rounded-2xl border border-[#171C1C]/15 bg-[#F1F4E8] p-6">
            {page === 'qr' && (
              <label className="mb-5 flex cursor-pointer items-center justify-center gap-3 rounded-xl border border-dashed border-[#171C1C]/30 px-5 py-8 text-sm font-semibold">
                <Upload size={18} />
                Upload QR image
                <input type="file" accept="image/*" onChange={handleQrFile} className="sr-only" />
              </label>
            )}
            <form onSubmit={runAnalysis} className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#171C1C]/50" />
                <input
                  value={input}
                  onChange={event => setInput(event.target.value)}
                  placeholder={page === 'qr' ? 'Decoded or pasted destination URL' : 'Enter a domain or URL'}
                  className="w-full rounded-xl border border-[#171C1C]/20 bg-[#E4EBD2] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#171C1C]"
                />
              </div>
              <button disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#171C1C] px-5 py-3 text-sm font-semibold text-[#E4EBD2] disabled:opacity-60">
                {loading ? <LoadingSpinner /> : <ShieldCheck size={16} />}
                Analyze
              </button>
            </form>
          </section>
        )}

        {error && <div role="alert" className="mt-5 rounded-xl border border-[#171C1C]/20 bg-[#F1F4E8] p-4 text-sm">{error}</div>}

        {result && (
          <section className="mt-6 grid gap-5 lg:grid-cols-2">
            <article className="rounded-2xl border border-[#171C1C]/15 bg-[#F1F4E8] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider opacity-60">Classification</p>
              <div className="mt-3"><ClassificationBadge value={result.classification} /></div>
              <p className="mt-4 text-sm leading-6">{result.recommendation}</p>
            </article>
            {page === 'domain' && result.domainIntelligence ? (
              <article className="rounded-2xl border border-[#171C1C]/15 bg-[#F1F4E8] p-5">
                <p className="text-xs font-semibold uppercase tracking-wider opacity-60">Domain intelligence</p>
                <dl className="mt-4 space-y-3 text-sm">
                  {[
                    ['Domain', result.domainIntelligence.domain],
                    ['IP address', result.domainIntelligence.ipAddress],
                    ['DNS', result.domainIntelligence.dnsResolution],
                    ['Registrar', result.domainIntelligence.registrar],
                    ['Reputation', result.domainIntelligence.domainReputation],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-4 border-b border-[#171C1C]/10 pb-2">
                      <dt className="opacity-60">{label}</dt><dd className="text-right">{value || 'Unavailable'}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ) : (
              <article className="rounded-2xl border border-[#171C1C]/15 bg-[#F1F4E8] p-5">
                <p className="text-xs font-semibold uppercase tracking-wider opacity-60">ML analysis</p>
                <p className="mt-4 text-sm">Prediction: <strong>{result.modelPrediction}</strong></p>
                <p className="mt-2 text-sm">Confidence: <strong>{Math.round(result.confidence * 100)}%</strong></p>
              </article>
            )}
          </section>
        )}

        {page === 'analytics' && stats && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Total scans', stats.totalScans],
              ['Safe', stats.safeCount],
              ['Suspicious', stats.suspiciousCount],
              ['Phishing', stats.phishingCount],
            ].map(([label, value]) => (
              <article key={label} className="rounded-2xl border border-[#171C1C]/15 bg-[#F1F4E8] p-5">
                <p className="text-xs font-semibold uppercase tracking-wider opacity-60">{label}</p>
                <p className="mt-3 text-3xl font-semibold">{value}</p>
              </article>
            ))}
          </div>
        )}

        {(page === 'alerts' || page === 'explainability') && (
          <section className="space-y-3">
            {(page === 'alerts' ? alertHistory : history).slice(0, 10).map(item => (
              <Link key={item.id} to={`/result/${item.id}`} className="flex items-center justify-between rounded-2xl border border-[#171C1C]/15 bg-[#F1F4E8] p-5 transition hover:-translate-y-0.5">
                <div className="min-w-0 pr-4">
                  <p className="truncate text-sm font-semibold">{item.domain || item.url}</p>
                  <p className="mt-1 text-xs opacity-60">{item.modelPrediction} · {item.summaryText}</p>
                </div>
                <ClassificationBadge value={item.classification} />
              </Link>
            ))}
            {!history.length && <p className="rounded-2xl border border-[#171C1C]/15 bg-[#F1F4E8] p-6 text-sm opacity-70">No scan records are available yet.</p>}
          </section>
        )}
      </main>
      <Footer variant="warm" />
    </div>
  );
}
