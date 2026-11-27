import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, MessageSquareWarning } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { AdminSidebar } from './AdminDashboard';
import { adminApi } from '@/services/api';
import { Skeleton } from '@/components/ui';
import { formatDate } from '@/lib/utils';
import type { PageResult, ScanFeedback } from '@/types';

export default function AdminFeedback() {
  const [data, setData] = useState<PageResult<ScanFeedback> | null>(null);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState<number | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    adminApi.getFeedback({ page, size: 20 })
      .then(setData)
      .catch(() => setError('Feedback could not be loaded. Please try again.'))
      .finally(() => setLoading(false));
  }, [page]);

  const markReviewed = async (id: number) => {
    setReviewingId(id);
    setError('');
    try {
      const updated = await adminApi.reviewFeedback(id);
      setData(current => current
        ? { ...current, content: current.content.map(item => item.id === id ? updated : item) }
        : current);
    } catch {
      setError('Feedback could not be marked as reviewed.');
    } finally {
      setReviewingId(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-dark-900">
      <Navbar />
      <div className="flex-1 mx-auto w-full max-w-7xl px-6 py-8">
        <div className="flex gap-6">
          <AdminSidebar />
          <main className="min-w-0 flex-1">
            <div className="mb-6 flex items-center justify-between">
              <h1 className="flex items-center gap-2 text-xl font-bold text-slate-100">
                <MessageSquareWarning size={20} className="text-purple-400" />
                Scan Feedback Review
              </h1>
              <span className="text-xs text-slate-500">{data?.totalElements ?? 0} submissions</span>
            </div>

            {error && <p role="alert" className="mb-4 rounded-lg border border-rose-500/20 bg-rose-500/5 p-3 text-sm text-rose-300">{error}</p>}
            <div className="glass-card overflow-hidden">
              {loading ? (
                <div className="space-y-3 p-6">{[...Array(5)].map((_, index) => <Skeleton key={index} className="h-20" />)}</div>
              ) : data?.content.length ? (
                <div className="divide-y divide-white/5">
                  {data.content.map(feedback => (
                    <article key={feedback.id} className="space-y-3 p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="break-all font-mono text-xs text-slate-300">{feedback.url}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            {feedback.submittedBy} · {formatDate(feedback.createdAt)}
                          </p>
                        </div>
                        <span className={`rounded border px-2 py-1 text-xs font-semibold ${
                          feedback.status === 'REVIEWED'
                            ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300'
                            : 'border-amber-500/20 bg-amber-500/10 text-amber-300'
                        }`}>
                          {feedback.status}
                        </span>
                      </div>
                      <p className="text-sm text-slate-300">
                        Predicted <strong>{feedback.predictedClassification}</strong>
                        <span className="mx-2 text-slate-600">→</span>
                        Reported <strong>{feedback.reportedClassification}</strong>
                      </p>
                      {feedback.details && <p className="whitespace-pre-wrap text-sm text-slate-400">{feedback.details}</p>}
                      {feedback.status === 'PENDING' && (
                        <button
                          type="button"
                          disabled={reviewingId !== null}
                          onClick={() => markReviewed(feedback.id)}
                          className="btn-secondary text-xs disabled:opacity-50"
                        >
                          {reviewingId === feedback.id ? 'Saving…' : 'Mark reviewed'}
                        </button>
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <p className="py-12 text-center text-sm text-slate-500">No feedback submissions yet.</p>
              )}

              {data && data.totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-white/8 px-4 py-3">
                  <p className="text-xs text-slate-500">Page {data.number + 1} of {data.totalPages}</p>
                  <div className="flex gap-2">
                    <button onClick={() => setPage(current => Math.max(0, current - 1))} disabled={page === 0} className="btn-secondary px-3 py-1 text-xs disabled:opacity-40" aria-label="Previous page">
                      <ChevronLeft size={13} />
                    </button>
                    <button onClick={() => setPage(current => current + 1)} disabled={page >= data.totalPages - 1} className="btn-secondary px-3 py-1 text-xs disabled:opacity-40" aria-label="Next page">
                      <ChevronRight size={13} />
                    </button>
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
