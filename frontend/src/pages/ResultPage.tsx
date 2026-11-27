import { useEffect, useState, type FormEvent } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Shield, Globe, Lock, BarChart3, Cpu, AlertTriangle,
  CheckCircle2, XCircle, ChevronDown, ChevronRight, Download,
  ExternalLink, Scan, ArrowLeft, Info, LucideIcon
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ReportDownloadButton } from '@/components/ReportDownloadButton';
import { feedbackApi, scanApi } from '@/services/api';
import { ClassificationBadge, RiskScoreBar, SeverityBadge, InfoRow, LoadingSpinner, Skeleton } from '@/components/ui';
import { formatDate, truncateUrl } from '@/lib/utils';
import type { Classification, ScanResult, ThreatIndicator } from '@/types';

function IndicatorList({ items, severity }: { items: ThreatIndicator[]; severity: string }) {
  if (!items || items.length === 0) return null;
  const borderColors = {
    CRITICAL: 'border-rose-500/20 bg-rose-500/5',
    WARNING: 'border-black/20 bg-black/5',
    POSITIVE: 'border-emerald-500/20 bg-emerald-500/5',
  }[severity.toUpperCase()] ?? 'border-white/10';

  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i} className={`notice-text flex items-start gap-3 p-3.5 rounded-xl border ${borderColors} animate-slideIn`} style={{ animationDelay: `${i * 50}ms` }}>
          <SeverityBadge severity={item.severity} className="mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-slate-200">{item.indicator}</p>
            <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{item.description}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function SectionCard({ title, icon: Icon, children, defaultOpen = true }: {
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="glass-card overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 hover:bg-white/3 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
            <Icon size={16} className="text-cyan-400" />
          </div>
          <span className="font-semibold text-slate-100 text-sm">{title}</span>
        </div>
        {open ? <ChevronDown size={16} className="text-slate-500" /> : <ChevronRight size={16} className="text-slate-500" />}
      </button>
      {open && (
        <div className="px-5 pb-5 border-t border-white/8 pt-4 animate-fadeIn">
          {children}
        </div>
      )}
    </div>
  );
}

export default function ResultPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [result, setResult] = useState<ScanResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedbackClassification, setFeedbackClassification] = useState<Classification | ''>('');
  const [feedbackDetails, setFeedbackDetails] = useState('');
  const [feedbackError, setFeedbackError] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [feedbackLoading, setFeedbackLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    setFeedbackClassification('');
    setFeedbackDetails('');
    setFeedbackError('');
    setFeedbackSubmitted(false);
    scanApi.getScanById(Number(id))
      .then(setResult)
      .catch(() => setError('Scan report not found or access denied.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleFeedbackSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!result?.id || !feedbackClassification || feedbackLoading) return;

    setFeedbackLoading(true);
    setFeedbackError('');
    try {
      await feedbackApi.submit(result.id, {
        reportedClassification: feedbackClassification,
        details: feedbackDetails,
      });
      setFeedbackSubmitted(true);
    } catch {
      setFeedbackError('Feedback could not be submitted. It may already have been sent for this scan.');
    } finally {
      setFeedbackLoading(false);
    }
  };

  const detectedKeywords = result?.urlFeatures?.detectedKeywords ?? [];

  return (
    <div className="min-h-screen flex flex-col bg-dark-900">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-10">
        {/* Back button */}
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-400 hover:text-slate-200 text-sm mb-6 transition-colors">
          <ArrowLeft size={15} />
          Back
        </button>

        {loading && (
          <div className="space-y-4">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        )}

        {error && (
          <div className="notice-text glass-card p-8 text-center">
            <XCircle size={40} className="text-rose-400 mx-auto mb-3" />
            <p className="text-slate-200 font-semibold">{error}</p>
            <Link to="/scan" className="btn-primary mt-4 mx-auto inline-flex">
              <Scan size={15} />
              Scan Another URL
            </Link>
          </div>
        )}

        {result && !loading && (
          <div className="space-y-5 animate-fadeIn">
            {/* Overall Assessment Card */}
            <div className="glass-card p-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-5">
                <div>
                  <p className="text-xs text-slate-500 mb-1 font-medium uppercase tracking-wide">Security Assessment</p>
                  <h1 className="text-2xl font-bold text-slate-100 mb-2">Website Risk Report</h1>
                  <p className="text-sm text-slate-400 font-mono">{truncateUrl(result.url, 70)}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <ClassificationBadge value={result.classification} />
                  <p className="text-xs text-slate-500">{result.createdAt ? formatDate(result.createdAt) : 'Instant Scan'}</p>
                </div>
              </div>

              {/* Metric Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-xs text-slate-500">Risk Score</p>
                  <p className={`text-2xl font-bold mt-1 ${result.riskScore >= 75 ? 'text-rose-400' : result.riskScore >= 50 ? 'text-slate-900' : result.riskScore >= 25 ? 'text-slate-900' : 'text-emerald-400'}`}>
                    {result.riskScore}<span className="text-base font-normal text-slate-600">/100</span>
                  </p>
                </div>
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-xs text-slate-500">Detection Confidence</p>
                  <p className="text-2xl font-bold mt-1 text-cyan-400">{Math.round((result.confidence ?? 0.5) * 100)}%</p>
                </div>
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-xs text-slate-500">Critical Signals</p>
                  <p className="text-2xl font-bold mt-1 text-rose-400">{result.criticalSignals?.length ?? 0}</p>
                </div>
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-xs text-slate-500">Warning Signals</p>
                  <p className="text-2xl font-bold mt-1 text-slate-900">{result.warningSignals?.length ?? 0}</p>
                </div>
              </div>

              <RiskScoreBar score={result.riskScore} />

              {/* Recommendation */}
              <div className={`mt-4 p-4 rounded-xl border ${
                result.classification === 'PHISHING' ? 'border-rose-500/25 bg-rose-500/8' :
                result.classification === 'SUSPICIOUS' ? 'border-black/25 bg-black/8' :
                'border-emerald-500/25 bg-emerald-500/8'
              }`}>
                <p className="text-sm text-slate-300 leading-relaxed">{result.recommendation}</p>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap gap-3 mt-5">
                <ReportDownloadButton
                  scanId={result.id}
                  className="btn-secondary text-xs"
                >
                  <Download size={13} />
                  Download PDF Report
                </ReportDownloadButton>
                <Link to="/scan" className="btn-primary text-xs">
                  <Scan size={13} />
                  Scan Another URL
                </Link>
                <a
                  href={result.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="btn-secondary text-xs"
                >
                  <ExternalLink size={13} />
                  Visit URL
                </a>
              </div>
            </div>

            <SectionCard title="Why this result?" icon={Info}>
              <p className="text-sm leading-relaxed text-slate-300">
                {result.summaryText || 'This result combines URL and security checks with the machine-learning prediction.'}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-slate-500">
                The indicators below list the observed signals behind this assessment. The ML probability is an estimate,
                not a causal explanation or guarantee of safety.
              </p>
            </SectionCard>

            {/* Security Signals */}
            <SectionCard title="Security Indicators" icon={Shield}>
              {(!result.criticalSignals || result.criticalSignals.length === 0) &&
               (!result.warningSignals || result.warningSignals.length === 0) &&
               (!result.positiveSignals || result.positiveSignals.length === 0) && (
                <p className="notice-text text-slate-400 text-sm">No specific security indicators were generated for this URL.</p>
              )}
              <div className="space-y-4">
                {result.criticalSignals && result.criticalSignals.length > 0 && (
                  <div>
                    <h4 className="notice-text text-xs font-bold text-rose-400 uppercase tracking-wide mb-2">⬤ Critical Indicators</h4>
                    <IndicatorList items={result.criticalSignals} severity="CRITICAL" />
                  </div>
                )}
                {result.warningSignals && result.warningSignals.length > 0 && (
                  <div>
                    <h4 className="notice-text text-xs font-bold text-slate-900 uppercase tracking-wide mb-2">⬤ Warning Indicators</h4>
                    <IndicatorList items={result.warningSignals} severity="WARNING" />
                  </div>
                )}
                {result.positiveSignals && result.positiveSignals.length > 0 && (
                  <div>
                    <h4 className="notice-text text-xs font-bold text-emerald-400 uppercase tracking-wide mb-2">⬤ Positive Indicators</h4>
                    <IndicatorList items={result.positiveSignals} severity="POSITIVE" />
                  </div>
                )}
              </div>
            </SectionCard>

            {/* URL Information */}
            <SectionCard title="URL Information" icon={Globe} defaultOpen={false}>
              {result.urlFeatures ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
                  <div>
                    <InfoRow label="Protocol" value={result.connectionSecurity?.httpsEnabled ? 'HTTPS' : 'HTTP'} />
                    <InfoRow label="Domain" value={result.domain} mono />
                    <InfoRow label="URL Length" value={`${result.urlFeatures.urlLength} characters`} />
                    <InfoRow label="Domain Length" value={`${result.urlFeatures.domainLength} characters`} />
                    <InfoRow label="Path Length" value={`${result.urlFeatures.pathLength} characters`} />
                    <InfoRow label="Subdomain Count" value={result.urlFeatures.subdomainCount} />
                  </div>
                  <div>
                    <InfoRow label="Dot Count" value={result.urlFeatures.dotCount} />
                    <InfoRow label="Hyphen Count" value={result.urlFeatures.hyphenCount} />
                    <InfoRow label="Digit Count" value={result.urlFeatures.digitCount} />
                    <InfoRow label="Special Characters" value={result.urlFeatures.specialCharacterCount} />
                    <InfoRow label="IP Address Host" value={result.urlFeatures.hasIp} />
                    <InfoRow label="@ Symbol Present" value={result.urlFeatures.hasAtSymbol} />
                  </div>
                </div>
              ) : <p className="notice-text text-slate-400 text-sm">URL feature data unavailable.</p>}
              {detectedKeywords.length > 0 && (
                <div className="notice-text mt-4 p-3 bg-black/5 border border-black/15 rounded-lg">
                  <p className="text-xs text-slate-900/80 font-medium mb-1">Sensitive Keywords Detected</p>
                  <div className="flex flex-wrap gap-1.5">
                    {detectedKeywords.map(kw => (
                      <span key={kw} className="px-2 py-0.5 bg-black/15 text-slate-900 rounded text-xs font-mono">{kw}</span>
                    ))}
                  </div>
                </div>
              )}
            </SectionCard>

            {/* Domain Intelligence */}
            <SectionCard title="Domain Intelligence" icon={BarChart3} defaultOpen={false}>
              {result.domainIntelligence ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
                  <div>
                    <InfoRow label="Domain" value={result.domainIntelligence.domain} mono />
                    <InfoRow label="TLD" value={result.domainIntelligence.tld} />
                    <InfoRow label="IP Address" value={result.domainIntelligence.ipAddress} mono />
                    <InfoRow label="DNS Resolution" value={result.domainIntelligence.dnsResolution} />
                  </div>
                  <div>
                    <InfoRow label="Domain Age" value={result.domainIntelligence.domainAge} />
                    <InfoRow label="Registrar" value={result.domainIntelligence.registrar} />
                    <InfoRow label="Country" value={result.domainIntelligence.country} />
                    <InfoRow label="Domain Reputation" value={result.domainIntelligence.domainReputation} />
                  </div>
                </div>
              ) : <p className="notice-text text-slate-400 text-sm">Domain intelligence unavailable.</p>}
            </SectionCard>

            {/* Connection Security */}
            <SectionCard title="Connection Security" icon={Lock} defaultOpen={false}>
              {result.connectionSecurity ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
                    <InfoRow label="HTTPS Enabled" value={result.connectionSecurity.httpsEnabled} />
                    <InfoRow label="Certificate Valid" value={result.connectionSecurity.certificateValid} />
                    <InfoRow label="Issuer" value={result.connectionSecurity.issuer} />
                    <InfoRow label="Expiration" value={result.connectionSecurity.expiration} />
                    <InfoRow label="TLS Version" value={result.connectionSecurity.tlsVersion} />
                    <InfoRow label="Status" value={result.connectionSecurity.status} />
                  </div>
                  <div className="notice-text mt-4 p-3 bg-blue-500/5 border border-blue-500/15 rounded-lg flex items-start gap-2">
                    <Info size={13} className="text-blue-400 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-blue-300/80">{result.connectionSecurity.explanation}</p>
                  </div>
                </>
              ) : <p className="notice-text text-slate-400 text-sm">Connection security data unavailable.</p>}
            </SectionCard>

            {/* Website Analysis */}
            <SectionCard title="Website Analysis" icon={Shield} defaultOpen={false}>
              {result.websiteAnalysis ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
                    <InfoRow label="Forms Detected" value={result.websiteAnalysis.formCount} />
                    <InfoRow label="Password Field" value={result.websiteAnalysis.hasPasswordField} />
                    <InfoRow label="Payment Field" value={result.websiteAnalysis.hasPaymentField} />
                    <InfoRow label="Cross-Domain Form" value={result.websiteAnalysis.hasCrossDomainForm} />
                    <InfoRow label="Internal Links" value={result.websiteAnalysis.internalLinkCount} />
                    <InfoRow label="External Links" value={result.websiteAnalysis.externalLinkCount} />
                    <InfoRow label="iFrames Found" value={result.websiteAnalysis.iframeCount} />
                    <InfoRow label="Obfuscated Script" value={result.websiteAnalysis.hasObfuscatedScript} />
                    <InfoRow label="Login/Verify Page" value={result.websiteAnalysis.isLoginOrVerificationPage} />
                  </div>
                  <p className="notice-text text-xs text-slate-500 mt-3 italic">{result.websiteAnalysis.statusText}</p>
                </>
              ) : <p className="notice-text text-slate-400 text-sm">Webpage analysis unavailable or timed out.</p>}
            </SectionCard>

            {/* ML Analysis */}
            <SectionCard title="ML Model Analysis" icon={Cpu} defaultOpen={false}>
              {result.mlAnalysis ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
                  <InfoRow label="ML Prediction" value={result.mlAnalysis.prediction} />
                  <InfoRow label="Phishing Probability" value={`${Math.round(result.mlAnalysis.probability * 100)}%`} />
                  <InfoRow label="Model Version" value={result.mlAnalysis.modelVersion} mono />
                  <InfoRow label="Status" value={result.mlAnalysis.statusText} />
                </div>
              ) : <p className="notice-text text-slate-400 text-sm">ML analysis unavailable.</p>}
              <div className="notice-text mt-3 p-3 bg-slate-500/5 border border-slate-500/15 rounded-lg flex items-start gap-2">
                <Info size={13} className="text-slate-400 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-slate-500">ML predictions are probabilistic estimates, not definitive judgments. The model was trained on URL structure features and may not capture all novel phishing techniques.</p>
              </div>
            </SectionCard>

            <SectionCard title="Was this result correct?" icon={Info}>
              {feedbackSubmitted ? (
                <p className="text-sm text-emerald-400">Thank you. Your feedback has been recorded for administrator review.</p>
              ) : (
                <form onSubmit={handleFeedbackSubmit} className="space-y-3">
                  <p className="text-sm text-slate-400">
                    Report the classification you believe is correct. Feedback is reviewed and does not immediately change model predictions.
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <select
                      required
                      value={feedbackClassification}
                      onChange={event => setFeedbackClassification(event.target.value as Classification | '')}
                      className="input-field"
                      aria-label="Correct classification"
                    >
                      <option value="">Choose a classification</option>
                      <option value="SAFE">Safe</option>
                      <option value="SUSPICIOUS">Suspicious</option>
                      <option value="PHISHING">Phishing</option>
                      <option value="UNKNOWN">Unknown</option>
                    </select>
                    <textarea
                      value={feedbackDetails}
                      onChange={event => setFeedbackDetails(event.target.value)}
                      maxLength={2000}
                      rows={2}
                      placeholder="Optional context"
                      className="input-field resize-y"
                    />
                  </div>
                  {feedbackError && <p role="alert" className="text-sm text-rose-400">{feedbackError}</p>}
                  <button type="submit" disabled={feedbackLoading || !feedbackClassification} className="btn-primary text-xs disabled:opacity-50">
                    {feedbackLoading ? 'Submitting…' : 'Submit feedback'}
                  </button>
                </form>
              )}
            </SectionCard>

            {/* Disclaimer */}
            <div className="notice-text glass-card p-5 border-slate-700/50">
              <p className="text-xs text-slate-500 leading-relaxed">
                <strong className="text-slate-400">Disclaimer:</strong> This automated risk assessment is based on available structural and behavioral signals. It does not constitute a guarantee of safety or maliciousness. Always verify important websites independently. phishurloriginals provides risk indicators, not absolute verdicts.
              </p>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
