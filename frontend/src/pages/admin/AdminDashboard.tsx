import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, Scan, Database, Cpu, FileText, MessageSquareWarning,
  Shield, ChevronRight, TrendingUp, AlertTriangle, CheckCircle
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { adminApi } from '@/services/api';
import { StatCard, Skeleton } from '@/components/ui';
import type { AdminDashboardStats } from '@/types';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { cn } from '@/lib/utils';

const ADMIN_NAV = [
  { icon: LayoutDashboard, label: 'Overview', href: '/admin' },
  { icon: Users, label: 'Users', href: '/admin/users' },
  { icon: Scan, label: 'Scans', href: '/admin/scans' },
  { icon: Database, label: 'Threat Intel', href: '/admin/threats' },
  { icon: Cpu, label: 'ML Analytics', href: '/admin/model' },
  { icon: FileText, label: 'System Logs', href: '/admin/logs' },
  { icon: MessageSquareWarning, label: 'Feedback Review', href: '/admin/feedback' },
];

function MiniTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="text-slate-400">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color ?? '#171C1C' }} className="font-semibold">{p.name}: {p.value}</p>
      ))}
    </div>
  );
}

export function AdminSidebar() {
  const location = useLocation();
  return (
    <aside className="w-52 flex-shrink-0 hidden lg:block">
      <div className="glass-card p-2 sticky top-24">
        {ADMIN_NAV.map(({ icon: Icon, label, href }) => (
          <Link
            key={href}
            to={href}
            className={cn(
              'flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 mb-1',
              location.pathname === href
                ? 'bg-purple-500/20 text-purple-400'
                : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
            )}
          >
            <Icon size={15} />
            {label}
          </Link>
        ))}
      </div>
    </aside>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getStats()
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const pieData = stats ? [
    { name: 'Phishing', value: stats.phishingDetections, color: '#171C1C' },
    { name: 'Suspicious', value: stats.suspiciousDetections, color: '#171C1CBF' },
    { name: 'Safe', value: stats.safeDetections, color: '#171C1C80' },
  ].filter(d => d.value > 0) : [];

  const volumeData = stats?.scanVolumeByDay
    ? Object.entries(stats.scanVolumeByDay).map(([day, count]) => ({ day, count }))
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-dark-900">
      <Navbar />
      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        <div className="flex gap-6">
          <AdminSidebar />
          <main className="flex-1 min-w-0">
            {/* Header */}
            <div className="mb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-medium mb-2">
                <Shield size={11} />
                Administrator Console
              </div>
              <h1 className="text-2xl font-bold text-slate-100">Admin Dashboard</h1>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-28" />)}
              </div>
            ) : stats ? (
              <>
                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                  <StatCard title="Total Users" value={stats.totalUsers} icon={<Users size={20} />} color="text-cyan-400" />
                  <StatCard title="Total Scans" value={stats.totalScans} icon={<Scan size={20} />} color="text-blue-400" />
                  <StatCard title="Phishing Detected" value={stats.phishingDetections} icon={<AlertTriangle size={20} />} color="text-rose-400" />
                  <StatCard title="Suspicious" value={stats.suspiciousDetections} icon={<TrendingUp size={20} />} color="text-slate-900" />
                  <StatCard title="Safe Confirmed" value={stats.safeDetections} icon={<CheckCircle size={20} />} color="text-emerald-400" />
                  <StatCard title="Threat Intel Entries" value={stats.threatIntelEntries} icon={<Database size={20} />} color="text-purple-400" />
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
                  <div className="glass-card p-5">
                    <p className="text-sm font-semibold text-slate-200 mb-4">Scan Volume by Day</p>
                    {volumeData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={volumeData}>
                          <XAxis dataKey="day" tick={{ fill: '#171C1C', fontSize: 11 }} />
                          <YAxis tick={{ fill: '#171C1C', fontSize: 11 }} />
                          <Tooltip content={<MiniTooltip />} />
                          <Bar dataKey="count" name="Scans" fill="#171C1C" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : <p className="text-slate-500 text-sm h-[200px] flex items-center justify-center">No data</p>}
                  </div>

                  <div className="glass-card p-5">
                    <p className="text-sm font-semibold text-slate-200 mb-4">Detection Distribution</p>
                    {pieData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                          <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75}
                            paddingAngle={3} dataKey="value">
                            {pieData.map((entry, i) => (
                              <Cell key={i} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip content={<MiniTooltip />} />
                          <Legend formatter={(v) => <span className="text-xs text-slate-400">{v}</span>} iconSize={8} />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : <p className="text-slate-500 text-sm">No detection data</p>}
                  </div>
                </div>

                {/* Quick Links */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {ADMIN_NAV.filter(n => n.href !== '/admin').map(({ icon: Icon, label, href }) => (
                    <Link key={href} to={href} className="glass-card-hover p-4 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                        <Icon size={15} className="text-purple-400" />
                      </div>
                      <span className="text-sm font-medium text-slate-300">{label}</span>
                      <ChevronRight size={13} className="text-slate-500 ml-auto" />
                    </Link>
                  ))}
                </div>
              </>
            ) : null}
          </main>
        </div>
      </div>
    </div>
  );
}
