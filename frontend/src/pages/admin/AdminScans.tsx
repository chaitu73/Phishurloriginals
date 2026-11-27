import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Scan, ExternalLink, Search } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { AdminSidebar } from './AdminDashboard';
import { adminApi } from '@/services/api';
import { ClassificationBadge, Skeleton } from '@/components/ui';
import { formatDate, truncateUrl } from '@/lib/utils';
import type { ScanResult, PageResult } from '@/types';

export default function AdminScans() {
  const [data, setData] = useState<PageResult<ScanResult> | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);

  const fetchScans = () => {
    setLoading(true);
    adminApi.getAllScans({ query: query || undefined, page, size: 15 })
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchScans(); }, [page]);

  return (
    <div className="min-h-screen flex flex-col bg-dark-900">
      <Navbar />
      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        <div className="flex gap-6">
          <AdminSidebar />
          <main className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                <Scan size={20} className="text-purple-400" /> Scan Management
              </h1>
              <span className="text-xs text-slate-500">{data?.totalElements ?? 0} total scans</span>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); setPage(0); fetchScans(); }} className="glass-card p-3 mb-5">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="Search by domain or URL..."
                    className="input-field pl-9"
                  />
                </div>
                <button type="submit" className="btn-secondary text-xs">Search</button>
              </div>
            </form>

            <div className="glass-card overflow-hidden">
              {loading ? (
                <div className="p-6 space-y-3">
                  {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-14" />)}
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/8 text-xs text-slate-500 uppercase tracking-wide">
                      <th className="text-left p-4">Domain / URL</th>
                      <th className="text-left p-4">Date</th>
                      <th className="text-left p-4">Classification</th>
                      <th className="text-left p-4">Risk</th>
                      <th className="text-right p-4">View</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {data?.content?.map(scan => (
                      <tr key={scan.id} className="hover:bg-white/3 transition-colors">
                        <td className="p-4">
                          <p className="text-slate-200 font-mono text-xs">{scan.domain || truncateUrl(scan.url, 40)}</p>
                        </td>
                        <td className="p-4 text-slate-500 text-xs">{scan.createdAt ? formatDate(scan.createdAt) : '—'}</td>
                        <td className="p-4"><ClassificationBadge value={scan.classification} /></td>
                        <td className="p-4">
                          <span className={`font-bold ${scan.riskScore >= 75 ? 'text-rose-400' : scan.riskScore >= 50 ? 'text-slate-900' : scan.riskScore >= 25 ? 'text-slate-900' : 'text-emerald-400'}`}>
                            {scan.riskScore}/100
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <Link to={`/result/${scan.id}`} className="text-slate-400 hover:text-cyan-400 transition-colors">
                            <ExternalLink size={14} />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {data && data.totalPages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 border-t border-white/8">
                  <p className="text-xs text-slate-500">Page {(data.number ?? 0) + 1} of {data.totalPages}</p>
                  <div className="flex gap-2">
                    <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} className="btn-secondary text-xs py-1 px-3 disabled:opacity-40">Prev</button>
                    <button onClick={() => setPage(p => p + 1)} disabled={page >= (data.totalPages ?? 1) - 1} className="btn-secondary text-xs py-1 px-3 disabled:opacity-40">Next</button>
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
