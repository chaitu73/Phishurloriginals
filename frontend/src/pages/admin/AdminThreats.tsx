import { useEffect, useState } from 'react';
import { Database, Plus, Trash2, Search, X } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { AdminSidebar } from './AdminDashboard';
import { adminApi } from '@/services/api';
import { LoadingSpinner, Skeleton } from '@/components/ui';
import { formatDate } from '@/lib/utils';
import type { ThreatEntry, PageResult } from '@/types';

const CATEGORIES = [
  'ALL', 'Credential Phishing', 'Banking Phishing', 'Social Media Phishing',
  'E-commerce Phishing', 'Fake Login', 'Scam', 'Suspicious Redirect', 'Malware Distribution'
];

const defaultForm: Partial<ThreatEntry> = {
  url: '', domain: '', classification: 'PHISHING', category: 'Credential Phishing', source: '', notes: ''
};

export default function AdminThreats() {
  const [data, setData] = useState<PageResult<ThreatEntry> | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('ALL');
  const [page, setPage] = useState(0);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<Partial<ThreatEntry>>(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);

  const fetchThreats = () => {
    setLoading(true);
    adminApi.getThreats({ query: query || undefined, category, page, size: 12 })
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchThreats(); }, [category, page]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.url || !form.domain) { alert('URL and Domain are required.'); return; }
    setSubmitting(true);
    try {
      await adminApi.addThreat(form as ThreatEntry);
      setShowAdd(false);
      setForm(defaultForm);
      fetchThreats();
    } catch { alert('Failed to add threat entry.'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this threat entry?')) return;
    setDeleting(id);
    try {
      await adminApi.deleteThreat(id);
      setData(prev => prev ? { ...prev, content: prev.content.filter(t => t.id !== id) } : null);
    } catch { alert('Delete failed.'); }
    finally { setDeleting(null); }
  };

  return (
    <div className="min-h-screen flex flex-col bg-dark-900">
      <Navbar />
      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        <div className="flex gap-6">
          <AdminSidebar />
          <main className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                <Database size={20} className="text-purple-400" /> Threat Intelligence
              </h1>
              <button onClick={() => setShowAdd(!showAdd)} className="btn-primary text-xs">
                <Plus size={13} /> Add Entry
              </button>
            </div>

            {/* Add Form */}
            {showAdd && (
              <div className="glass-card p-5 mb-5 animate-fadeIn">
                <div className="flex items-center justify-between mb-4">
                  <p className="font-semibold text-slate-200 text-sm">Add Threat Intelligence Entry</p>
                  <button onClick={() => setShowAdd(false)} className="text-slate-500 hover:text-slate-300"><X size={16} /></button>
                </div>
                <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">URL *</label>
                    <input value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))} className="input-field" placeholder="https://phishing-site.com" />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Domain *</label>
                    <input value={form.domain} onChange={e => setForm(f => ({ ...f, domain: e.target.value }))} className="input-field" placeholder="phishing-site.com" />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Classification</label>
                    <select value={form.classification} onChange={e => setForm(f => ({ ...f, classification: e.target.value }))} className="input-field">
                      <option>PHISHING</option>
                      <option>SUSPICIOUS</option>
                      <option>MALWARE</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Category</label>
                    <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="input-field">
                      {CATEGORIES.filter(c => c !== 'ALL').map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Source</label>
                    <input value={form.source} onChange={e => setForm(f => ({ ...f, source: e.target.value }))} className="input-field" placeholder="Manual review / Security report..." />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Notes</label>
                    <input value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className="input-field" placeholder="Additional context..." />
                  </div>
                  <div className="sm:col-span-2">
                    <button type="submit" disabled={submitting} className="btn-primary text-xs">
                      {submitting ? <LoadingSpinner size={14} /> : <Plus size={13} />}
                      {submitting ? 'Adding...' : 'Add Threat Entry'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Filters */}
            <div className="glass-card p-3 mb-5">
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map(c => (
                  <button
                    key={c}
                    onClick={() => { setCategory(c); setPage(0); }}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                      category === c ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' : 'bg-white/5 text-slate-500 border border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="glass-card overflow-hidden">
              {loading ? (
                <div className="p-6 space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14" />)}</div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/8 text-xs text-slate-500 uppercase tracking-wide">
                      <th className="text-left p-4">Domain</th>
                      <th className="text-left p-4">Category</th>
                      <th className="text-left p-4">Source</th>
                      <th className="text-left p-4">Added</th>
                      <th className="text-right p-4">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {data?.content?.map(t => (
                      <tr key={t.id} className="hover:bg-white/3">
                        <td className="p-4">
                          <p className="text-slate-200 font-mono text-xs">{t.domain}</p>
                          <p className="text-xs text-rose-400/70">{t.classification}</p>
                        </td>
                        <td className="p-4 text-slate-400 text-xs">{t.category}</td>
                        <td className="p-4 text-slate-500 text-xs">{t.source || '—'}</td>
                        <td className="p-4 text-slate-500 text-xs">{t.createdAt ? formatDate(t.createdAt) : '—'}</td>
                        <td className="p-4 text-right">
                          <button onClick={() => handleDelete(t.id!)} disabled={deleting === t.id} className="p-2 rounded-lg hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 transition-colors">
                            {deleting === t.id ? <LoadingSpinner size={13} /> : <Trash2 size={13} />}
                          </button>
                        </td>
                      </tr>
                    ))}
                    {data?.content?.length === 0 && (
                      <tr><td colSpan={5} className="p-8 text-center text-slate-500 text-sm">No threat entries found.</td></tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
