import { useEffect, useState } from 'react';
import { FileText, ChevronLeft, ChevronRight } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { AdminSidebar } from './AdminDashboard';
import { adminApi } from '@/services/api';
import { Skeleton } from '@/components/ui';
import { formatDate } from '@/lib/utils';
import type { SystemLog, PageResult } from '@/types';

const ACTION_COLORS: Record<string, string> = {
  USER_REGISTERED: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  USER_LOGIN: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  URL_SCANNED: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
  SCAN_DELETED: 'text-slate-900 bg-black/10 border-black/20',
  USER_DEACTIVATED: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  USER_ACTIVATED: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  THREAT_ADDED: 'text-slate-900 bg-black/10 border-black/20',
  THREAT_DELETED: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  REPORT_DOWNLOADED: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
};

export default function AdminLogs() {
  const [data, setData] = useState<PageResult<SystemLog> | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);

  useEffect(() => {
    setLoading(true);
    adminApi.getSystemLogs({ page, size: 20 })
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div className="min-h-screen flex flex-col bg-dark-900">
      <Navbar />
      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        <div className="flex gap-6">
          <AdminSidebar />
          <main className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                <FileText size={20} className="text-purple-400" /> System Audit Logs
              </h1>
              <span className="text-xs text-slate-500">{data?.totalElements ?? 0} log entries</span>
            </div>

            <div className="glass-card overflow-hidden">
              {loading ? (
                <div className="p-6 space-y-3">
                  {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-12" />)}
                </div>
              ) : (
                <>
                  <div className="divide-y divide-white/5">
                    {data?.content?.length === 0 ? (
                      <p className="text-slate-500 text-sm text-center py-10">No audit log entries yet.</p>
                    ) : (
                      data?.content?.map(log => (
                        <div key={log.id} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-4 hover:bg-white/3 transition-colors">
                          <div className="flex-shrink-0">
                            <span className={`text-xs px-2 py-0.5 rounded font-semibold border ${ACTION_COLORS[log.action] ?? 'text-slate-400 bg-slate-500/10 border-slate-500/20'}`}>
                              {log.action}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-slate-300 truncate">{log.details}</p>
                            <p className="text-xs text-slate-500">
                              {log.userEmail} · {log.ipAddress}
                            </p>
                          </div>
                          <div className="text-xs text-slate-500 flex-shrink-0">
                            {log.createdAt ? formatDate(log.createdAt) : '—'}
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {data && data.totalPages > 1 && (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-white/8">
                      <p className="text-xs text-slate-500">Page {(data.number ?? 0) + 1} of {data.totalPages}</p>
                      <div className="flex gap-2">
                        <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} className="btn-secondary text-xs py-1 px-3 disabled:opacity-40">
                          <ChevronLeft size={13} />
                        </button>
                        <button onClick={() => setPage(p => p + 1)} disabled={page >= (data.totalPages ?? 1) - 1} className="btn-secondary text-xs py-1 px-3 disabled:opacity-40">
                          <ChevronRight size={13} />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
