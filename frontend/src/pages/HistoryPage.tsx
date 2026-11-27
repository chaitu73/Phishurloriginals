import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, Filter, Trash2, ExternalLink, Download,
  ChevronLeft, ChevronRight, Scan
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ReportDownloadButton } from '@/components/ReportDownloadButton';
import { scanApi } from '@/services/api';
import { ClassificationBadge, LoadingSpinner, Skeleton } from '@/components/ui';
import { formatDate, truncateUrl } from '@/lib/utils';
import type { ScanResult, PageResult } from '@/types';

const FILTERS = ['ALL', 'SAFE', 'SUSPICIOUS', 'PHISHING', 'UNKNOWN'];

export default function HistoryPage() {
  const [data, setData] = useState<PageResult<ScanResult> | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [page, setPage] = useState(0);
  const [deleting, setDeleting] = useState<number | null>(null);

  const fetchScans = () => {
    setLoading(true);
    scanApi.getUserScans({ query: query || undefined, filter, page, size: 12 })
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchScans(); }, [filter, page]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    fetchScans();
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this scan record?')) return;
    setDeleting(id);
    try {
      await scanApi.deleteScan(id);
      setData(prev => prev ? {
        ...prev,
        content: prev.content.filter(s => s.id !== id),
        totalElements: prev.totalElements - 1,
      } : null);
    } catch { alert('Delete failed.'); }
    finally { setDeleting(null); }
  };

  return (
    <div className="min-h-screen flex flex-col bg-dark-900">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-100">Scan History</h1>
            <p className="text-slate-400 text-sm mt-1">
              {data ? `${data.totalElements} total scans` : 'Loading...'}
            </p>
          </div>
          <Link to="/scan" className="btn-primary">
            <Scan size={15} />
            New Scan
          </Link>
        </div>

        {/* Search & Filters */}
        <div className="glass-card p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <form onSubmit={handleSearch} className="flex flex-1 gap-2">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search by domain or URL..."
                  className="input-field pl-9"
                />
              </div>
              <button type="submit" className="btn-secondary">
                <Search size={14} />
                Search
              </button>
            </form>

            <div className="flex gap-1 flex-wrap">
              {FILTERS.map(f => (
                <button
                  key={f}
                  onClick={() => { setFilter(f); setPage(0); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                    filter === f
                      ? f === 'ALL' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                        : f === 'PHISHING' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        : f === 'SUSPICIOUS' ? 'bg-black/20 text-slate-900 border border-black/30'
                        : f === 'SAFE' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-slate-500/20 text-slate-400 border border-slate-500/30'
                      : 'bg-white/5 text-slate-500 border border-white/10 hover:bg-white/10'
                  }`}
                >
                  {f === 'SAFE' ? 'LEGITIMATE' : f}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="glass-card overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-14" />)}
            </div>
          ) : data?.content?.length === 0 ? (
            <div className="p-12 text-center">
              <Scan size={36} className="text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">No scan records found.</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/8 text-xs text-slate-500 uppercase tracking-wide">
                      <th className="text-left p-4">URL / Domain</th>
                      <th className="text-left p-4">Date</th>
                      <th className="text-left p-4">Classification</th>
                      <th className="text-left p-4">Risk</th>
                      <th className="text-left p-4">Confidence</th>
                      <th className="text-right p-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {data?.content?.map((scan) => (
                      <tr key={scan.id} className="hover:bg-white/3 transition-colors">
                        <td className="p-4">
                          <p className="text-slate-200 font-mono text-xs font-medium">{scan.domain || truncateUrl(scan.url, 35)}</p>
                          <p className="text-slate-500 text-xs mt-0.5 truncate max-w-xs">{truncateUrl(scan.url, 45)}</p>
                        </td>
                        <td className="p-4 text-slate-400 text-xs whitespace-nowrap">
                          {scan.createdAt ? formatDate(scan.createdAt) : '—'}
                        </td>
                        <td className="p-4">
                          <ClassificationBadge value={scan.classification} />
                        </td>
                        <td className="p-4">
                          <span className={`font-bold text-sm ${
                            (scan.riskScore ?? 0) >= 75 ? 'text-rose-400' :
                            (scan.riskScore ?? 0) >= 50 ? 'text-slate-900' :
                            (scan.riskScore ?? 0) >= 25 ? 'text-slate-900' : 'text-emerald-400'
                          }`}>
                            {scan.riskScore ?? 0}/100
                          </span>
                        </td>
                        <td className="p-4 text-slate-400">
                          {scan.confidence !== undefined ? `${Math.round(scan.confidence * 100)}%` : '—'}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-1 justify-end">
                            <Link to={`/result/${scan.id}`} className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-cyan-400 transition-colors" title="View Report">
                              <ExternalLink size={14} />
                            </Link>
                            <ReportDownloadButton
                              scanId={scan.id}
                              className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-cyan-400 transition-colors"
                            >
                              <Download size={14} />
                            </ReportDownloadButton>
                            <button
                              onClick={() => handleDelete(scan.id)}
                              disabled={deleting === scan.id}
                              className="p-2 rounded-lg hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 transition-colors"
                              title="Delete"
                            >
                              {deleting === scan.id
                                ? <LoadingSpinner size={14} />
                                : <Trash2 size={14} />}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {data && data.totalPages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 border-t border-white/8">
                  <p className="text-xs text-slate-500">
                    Page {(data.number ?? 0) + 1} of {data.totalPages} ({data.totalElements} records)
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPage(p => Math.max(0, p - 1))}
                      disabled={page === 0}
                      className="btn-secondary text-xs py-1.5 px-3 disabled:opacity-40"
                    >
                      <ChevronLeft size={13} />
                    </button>
                    <button
                      onClick={() => setPage(p => p + 1)}
                      disabled={page >= (data.totalPages ?? 1) - 1}
                      className="btn-secondary text-xs py-1.5 px-3 disabled:opacity-40"
                    >
                      <ChevronRight size={13} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
