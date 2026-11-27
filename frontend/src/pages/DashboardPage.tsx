import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Scan, Shield, AlertTriangle, CheckCircle, ExternalLink, ArrowRight, Cpu,
  Globe2, Activity, ShieldCheck,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { dashboardApi } from '@/services/api';
import { Skeleton } from '@/components/ui';
import { formatDate, truncateUrl } from '@/lib/utils';
import type { DashboardStats } from '@/types';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

const CHART_COLORS = {
  PHISHING: '#171C1C',
  SUSPICIOUS: '#171C1CBF',
  SAFE: '#171C1C80',
  UNKNOWN: '#171C1C40',
};

const classificationStyles: Record<string, string> = {
  PHISHING: 'border-[#171C1C]/25 bg-[#171C1C]/10 text-[#171C1C]',
  SUSPICIOUS: 'border-[#171C1C]/30 bg-[#171C1C]/10 text-[#171C1C]',
  SAFE: 'border-[#171C1C]/20 bg-[#171C1C]/5 text-[#171C1C]',
  UNKNOWN: 'border-[#171C1C]/20 bg-[#171C1C]/5 text-[#171C1C]',
};

function MiniTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-[#171C1C]/20 bg-[#E4EBD2] px-3 py-2 text-xs shadow-lg">
      <p className="text-[#171C1C]">{label}</p>
      {payload.map((item: any, index: number) => (
        <p key={index} style={{ color: item.color }} className="font-semibold">
          {item.name}: {item.value}
        </p>
      ))}
    </div>
  );
}

function DashboardStat({
  title,
  value,
  description,
  icon,
  tone,
}: {
  title: string;
  value: number | string;
  description: string;
  icon: React.ReactNode;
  tone: string;
}) {
  return (
    <article className="rounded-2xl border border-[#171C1C]/20 bg-[#E4EBD2] p-5 shadow-[0_8px_24px_rgba(23,28,28,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(23,28,28,0.08)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#171C1C]">{title}</p>
          <p className="mt-3 font-mono text-3xl font-semibold tracking-tight text-[#171C1C]">{value}</p>
          <p className="mt-1 text-xs text-[#171C1C]">{description}</p>
        </div>
        <div className={`rounded-xl p-2.5 ${tone}`}>{icon}</div>
      </div>
    </article>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [modelAccuracy, setModelAccuracy] = useState<number | null>(null);
  const [modelMetricsStatus, setModelMetricsStatus] = useState('');
  const [modelMetricsLoading, setModelMetricsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    dashboardApi.getStats()
      .then(setStats)
      .catch(() => setError('Dashboard analytics could not be loaded. Please try again.'))
      .finally(() => setLoading(false));
    dashboardApi.getModelMetrics()
      .then(metrics => {
        if (typeof metrics.accuracy === 'number') {
          setModelAccuracy(metrics.accuracy);
        } else {
          setModelMetricsStatus(metrics.status ?? 'Model metrics unavailable.');
        }
      })
      .catch(() => setModelMetricsStatus('Model metrics unavailable.'))
      .finally(() => setModelMetricsLoading(false));
  }, []);

  const pieData = stats ? [
    { name: 'Phishing', value: stats.phishingCount, color: CHART_COLORS.PHISHING },
    { name: 'Suspicious', value: stats.suspiciousCount, color: CHART_COLORS.SUSPICIOUS },
    { name: 'Legitimate', value: stats.safeCount, color: CHART_COLORS.SAFE },
    { name: 'Unknown', value: stats.unknownCount, color: CHART_COLORS.UNKNOWN },
  ].filter(item => item.value > 0) : [];

  const dailyActivity = stats?.scanVolumeByDay
    ? Object.entries(stats.scanVolumeByDay).map(([day, count]) => ({ day, count }))
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-[#E4EBD2] text-[#171C1C]">
      <Navbar variant="warm" />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 sm:py-10">
        <section className="relative mb-7 overflow-hidden rounded-[26px] bg-[#171C1C] px-6 py-7 text-[#E4EBD2] shadow-[0_18px_48px_rgba(23,28,28,0.15)] sm:px-9 sm:py-9">
          <div className="pointer-events-none absolute -right-10 -top-24 h-80 w-80 rounded-full border border-[#E4EBD2]/10" />
          <div className="pointer-events-none absolute -right-1 top-0 h-56 w-56 rounded-full border border-[#E4EBD2]/15" />
          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#E4EBD2]/20 bg-[#E4EBD2]/[0.04] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#E4EBD2]">
                <Activity size={13} />
                Personal security overview
              </div>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Security Dashboard</h1>
              <p className="mt-2 text-sm text-[#E4EBD2]">Your URL analysis overview and recent activity.</p>
            </div>
            <Link
              to="/scan"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E4EBD2] px-4 py-3 text-sm font-semibold text-[#171C1C] transition hover:bg-[#E4EBD2]/80"
            >
              <Scan size={16} />
              Scan New URL
              <ArrowRight size={15} />
            </Link>
          </div>
        </section>

        {loading ? (
          <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {[...Array(5)].map((_, index) => (
              <Skeleton key={index} className="h-32 rounded-2xl bg-[#171C1C]/10" />
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="rounded-2xl border border-[#171C1C]/20 bg-[#E4EBD2] p-5 text-sm text-[#171C1C]">
            {error}
          </div>
        ) : stats ? (
          <>
            <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
              <DashboardStat
                title="Total scans"
                value={stats.totalScans}
                description="All-time URL checks"
                icon={<Scan size={19} />}
                tone="bg-[#171C1C]/[0.06] text-[#171C1C]"
              />
              <DashboardStat
                title="Legitimate"
                value={stats.safeCount}
                description="No major threat signals"
                icon={<CheckCircle size={19} />}
                tone="bg-[#171C1C]/10 text-[#171C1C]"
              />
              <DashboardStat
                title="Suspicious"
                value={stats.suspiciousCount}
                description="Worth a closer look"
                icon={<AlertTriangle size={19} />}
                tone="bg-[#171C1C]/10 text-[#171C1C]"
              />
              <DashboardStat
                title="Phishing"
                value={stats.phishingCount}
                description="High-risk detections"
                icon={<Shield size={19} />}
                tone="bg-[#171C1C]/10 text-[#171C1C]"
              />
              <DashboardStat
                title="Model accuracy"
                value={modelMetricsLoading ? 'Loading…' : modelAccuracy == null ? '—' : `${(modelAccuracy * 100).toFixed(2)}%`}
                description={modelAccuracy == null ? modelMetricsStatus || 'Metrics unavailable' : 'Measured on held-out data'}
                icon={<Cpu size={19} />}
                tone="bg-[#171C1C]/[0.06] text-[#171C1C]"
              />
            </div>

            <div className="mb-7 grid grid-cols-1 gap-5 lg:grid-cols-3">
              <section className="rounded-2xl border border-[#171C1C]/20 bg-[#E4EBD2] p-5 shadow-[0_8px_24px_rgba(23,28,28,0.04)]">
                <div className="mb-1 flex items-center gap-2">
                  <ShieldCheck size={16} className="text-[#171C1C]" />
                  <h2 className="text-sm font-semibold text-[#171C1C]">Threat distribution</h2>
                </div>
                <p className="mb-3 text-xs text-[#171C1C]">Results across your analyzed URLs</p>
                {pieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="48%"
                        innerRadius={55}
                        outerRadius={82}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                      </Pie>
                      <Tooltip content={<MiniTooltip />} />
                      <Legend
                        formatter={value => <span className="text-xs text-[#171C1C]">{value}</span>}
                        iconSize={8}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-[220px] flex-col items-center justify-center text-center">
                    <Globe2 size={26} className="mb-2 text-[#171C1C]" />
                    <p className="text-sm text-[#171C1C]">No scan data yet</p>
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-[#171C1C]/20 bg-[#E4EBD2] p-5 shadow-[0_8px_24px_rgba(23,28,28,0.04)] lg:col-span-2">
                <div className="mb-1 flex items-center gap-2">
                  <Activity size={16} className="text-[#171C1C]" />
                  <h2 className="text-sm font-semibold text-[#171C1C]">Recent scan activity</h2>
                </div>
                <p className="mb-3 text-xs text-[#171C1C]">Daily scans over the last seven days</p>
                {dailyActivity.some(activity => activity.count > 0) ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={dailyActivity}>
                      <XAxis dataKey="day" tick={{ fill: '#171C1C', fontSize: 10 }} axisLine={{ stroke: '#171C1C' }} tickLine={false} />
                      <YAxis allowDecimals={false} tick={{ fill: '#171C1C', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<MiniTooltip />} cursor={{ fill: '#171C1C', opacity: 0.04 }} />
                      <Bar dataKey="count" name="Scans" fill="#171C1C" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-[220px] flex-col items-center justify-center text-center">
                    <Activity size={26} className="mb-2 text-[#171C1C]" />
                    <p className="text-sm text-[#171C1C]">No recent scans</p>
                  </div>
                )}
              </section>
            </div>

            <section className="overflow-hidden rounded-2xl border border-[#171C1C]/20 bg-[#E4EBD2] shadow-[0_8px_24px_rgba(23,28,28,0.04)]">
              <div className="flex items-center justify-between border-b border-[#E4EBD2] px-5 py-4 sm:px-6">
                <div>
                  <h2 className="text-sm font-semibold text-[#171C1C]">Recent scans</h2>
                  <p className="mt-1 text-xs text-[#171C1C]">Your latest URL security checks</p>
                </div>
                <Link to="/history" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171C1C] transition hover:text-[#171C1C]">
                  View all <ArrowRight size={13} />
                </Link>
              </div>
              {stats.recentScans && stats.recentScans.length > 0 ? (
                <div className="divide-y divide-[#E4EBD2]">
                  {stats.recentScans.slice(0, 8).map(scan => (
                    <div key={scan.id} className="flex flex-col gap-3 px-5 py-4 transition hover:bg-[#E4EBD2]/60 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="h-2.5 w-2.5 flex-shrink-0 rounded-full bg-[#171C1C]" />
                        <div className="min-w-0">
                          <p className="truncate font-mono text-sm text-[#171C1C]">{scan.domain || truncateUrl(scan.url, 40)}</p>
                          <p className="mt-1 text-xs text-[#171C1C]">{scan.createdAt ? formatDate(scan.createdAt) : ''}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-3 pl-5 sm:justify-end sm:pl-0">
                        <span className="font-mono text-sm font-semibold text-[#171C1C]">
                          {scan.riskScore}<span className="text-xs font-normal text-[#171C1C]"> / 100</span>
                        </span>
                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] ${classificationStyles[scan.classification] ?? classificationStyles.UNKNOWN}`}>
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          {scan.classification}
                        </span>
                        <Link to={`/result/${scan.id}`} aria-label={`View scan result for ${scan.domain || scan.url}`} className="rounded-lg p-2 text-[#171C1C] transition hover:bg-[#E4EBD2] hover:text-[#171C1C]">
                          <ExternalLink size={15} />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="px-6 py-14 text-center">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E4EBD2] text-[#171C1C]">
                    <Scan size={22} />
                  </div>
                  <p className="text-sm font-medium text-[#171C1C]">No scans yet</p>
                  <p className="mt-1 text-xs text-[#171C1C]">Start by analyzing a URL to see your results here.</p>
                  <Link to="/scan" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#171C1C] px-4 py-2.5 text-xs font-semibold text-[#E4EBD2] transition hover:bg-[#171C1C]">
                    <Scan size={14} />
                    Analyze a URL
                  </Link>
                </div>
              )}
            </section>
          </>
        ) : null}
      </main>
      <Footer variant="warm" />
    </div>
  );
}
