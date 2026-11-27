import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { User, Scan, Shield, Calendar, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate } from '@/lib/utils';

export default function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="min-h-screen flex flex-col bg-dark-900">
      <Navbar />
      <main className="flex-1 max-w-2xl mx-auto w-full px-6 py-10">
        <h1 className="text-2xl font-bold text-slate-100 mb-8">Profile</h1>

        {/* Profile Card */}
        <div className="glass-card p-6 mb-5">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-2xl font-bold text-white shadow-lg">
              {user.name[0].toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-100">{user.name}</h2>
              <p className="text-slate-400 text-sm">{user.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold border ${
                  user.role === 'ROLE_ADMIN'
                    ? 'bg-purple-500/20 text-purple-400 border-purple-500/30'
                    : 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
                }`}>
                  {user.role === 'ROLE_ADMIN' ? 'Administrator' : 'User'}
                </span>
                {user.isActive && (
                  <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    Active
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-5">
          <div className="glass-card p-5">
            <p className="text-xs text-slate-500 mb-1">Total Scans</p>
            <p className="text-2xl font-bold text-cyan-400">{user.totalScans ?? 0}</p>
          </div>
          <div className="glass-card p-5">
            <p className="text-xs text-slate-500 mb-1">Member Since</p>
            <p className="text-sm font-semibold text-slate-200">
              {user.createdAt ? formatDate(user.createdAt) : '—'}
            </p>
          </div>
        </div>

        {/* Account Details */}
        <div className="glass-card p-6 mb-5">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Account Details</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <User size={15} className="text-slate-500" />
              <span className="text-slate-400">Name:</span>
              <span className="text-slate-200">{user.name}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Mail size={15} className="text-slate-500" />
              <span className="text-slate-400">Email:</span>
              <span className="text-slate-200 font-mono">{user.email}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Shield size={15} className="text-slate-500" />
              <span className="text-slate-400">Role:</span>
              <span className="text-slate-200">{user.role === 'ROLE_ADMIN' ? 'Administrator' : 'Standard User'}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Calendar size={15} className="text-slate-500" />
              <span className="text-slate-400">Account Created:</span>
              <span className="text-slate-200">{user.createdAt ? formatDate(user.createdAt) : '—'}</span>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-slate-300 mb-3">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            <Link to="/scan" className="btn-primary justify-center py-2.5 text-xs">
              <Scan size={14} />
              Scan a URL
            </Link>
            <Link to="/history" className="btn-secondary justify-center py-2.5 text-xs">
              View History
            </Link>
            <Link to="/settings" className="btn-secondary justify-center py-2.5 text-xs col-span-2">
              Account Settings
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
