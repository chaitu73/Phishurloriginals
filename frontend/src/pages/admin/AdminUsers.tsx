import { useEffect, useState } from 'react';
import { Users, Search, Shield, UserCheck, UserX } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { AdminSidebar } from './AdminDashboard';
import { adminApi } from '@/services/api';
import { LoadingSpinner, Skeleton } from '@/components/ui';
import { formatDate } from '@/lib/utils';
import type { User } from '@/types';

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [filtered, setFiltered] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState<number | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    adminApi.getAllUsers()
      .then(data => { setUsers(data); setFiltered(data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (q: string) => {
    setSearch(q);
    const lower = q.toLowerCase();
    setFiltered(users.filter(u => u.name.toLowerCase().includes(lower) || u.email.toLowerCase().includes(lower)));
  };

  const handleToggle = async (id: number) => {
    setToggling(id);
    try {
      const updated = await adminApi.toggleUserActive(id);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, isActive: updated.isActive } : u));
      setFiltered(prev => prev.map(u => u.id === id ? { ...u, isActive: updated.isActive } : u));
    } catch { alert('Toggle failed.'); }
    finally { setToggling(null); }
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
                <Users size={20} className="text-purple-400" />
                User Management
              </h1>
              <span className="text-xs text-slate-500">{users.length} total users</span>
            </div>

            {/* Search */}
            <div className="glass-card p-3 mb-5">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  value={search}
                  onChange={e => handleSearch(e.target.value)}
                  placeholder="Search users by name or email..."
                  className="input-field pl-9"
                />
              </div>
            </div>

            <div className="glass-card overflow-hidden">
              {loading ? (
                <div className="p-6 space-y-3">
                  {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14" />)}
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/8 text-xs text-slate-500 uppercase tracking-wide">
                      <th className="text-left p-4">User</th>
                      <th className="text-left p-4">Role</th>
                      <th className="text-left p-4">Joined</th>
                      <th className="text-left p-4">Scans</th>
                      <th className="text-left p-4">Status</th>
                      <th className="text-right p-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filtered.map(u => (
                      <tr key={u.id} className="hover:bg-white/3 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/60 to-blue-600/60 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                              {u.name[0]}
                            </div>
                            <div>
                              <p className="text-slate-200 font-medium">{u.name}</p>
                              <p className="text-slate-500 text-xs">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold border ${
                            u.role === 'ROLE_ADMIN'
                              ? 'bg-purple-500/20 text-purple-400 border-purple-500/30'
                              : 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
                          }`}>
                            {u.role === 'ROLE_ADMIN' ? 'Admin' : 'User'}
                          </span>
                        </td>
                        <td className="p-4 text-slate-400 text-xs">{u.createdAt ? formatDate(u.createdAt) : '—'}</td>
                        <td className="p-4 text-slate-300 font-semibold">{u.totalScans ?? 0}</td>
                        <td className="p-4">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold border ${
                            u.isActive
                              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                          }`}>
                            {u.isActive ? 'Active' : 'Deactivated'}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => handleToggle(u.id)}
                            disabled={toggling === u.id}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 ml-auto ${
                              u.isActive
                                ? 'bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500/20'
                                : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                            }`}
                          >
                            {toggling === u.id ? <LoadingSpinner size={12} /> : u.isActive ? <UserX size={12} /> : <UserCheck size={12} />}
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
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
