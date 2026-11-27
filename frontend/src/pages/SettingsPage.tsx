import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Settings, Shield, Trash2, LogOut, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-dark-900">
      <Navbar />
      <main className="flex-1 max-w-2xl mx-auto w-full px-6 py-10">
        <h1 className="text-2xl font-bold text-slate-100 mb-8">Settings</h1>

        {/* Account Section */}
        <div className="glass-card p-6 mb-5">
          <h2 className="font-semibold text-slate-200 text-sm mb-4">Account</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/3">
              <div>
                <p className="text-sm text-slate-200">{user?.name}</p>
                <p className="text-xs text-slate-500">{user?.email}</p>
              </div>
              <span className="text-xs text-slate-500 bg-white/5 px-2 py-1 rounded">
                {user?.role === 'ROLE_ADMIN' ? 'Admin' : 'User'}
              </span>
            </div>
          </div>
        </div>

        {/* Privacy Section */}
        <div className="glass-card p-6 mb-5">
          <h2 className="font-semibold text-slate-200 text-sm mb-4">Privacy & Data</h2>
          <div className="notice-text p-4 bg-blue-500/5 border border-blue-500/15 rounded-xl mb-4">
            <div className="flex items-start gap-2">
              <Info size={14} className="text-blue-400 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-blue-300/80 leading-relaxed">
                Submitted URLs are stored in your scan history and associated with your account. You can delete individual scans from the History page. Avoid submitting URLs containing personal tokens or confidential information.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/history')}
            className="btn-secondary w-full justify-center py-2.5 text-xs"
          >
            <Trash2 size={13} />
            Manage Scan History
          </button>
        </div>

        {/* Security Section */}
        <div className="glass-card p-6 mb-5">
          <h2 className="font-semibold text-slate-200 text-sm mb-4">Security</h2>
          <div className="space-y-2 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Shield size={12} className="text-emerald-400" />
              Password stored using BCrypt encryption
            </div>
            <div className="flex items-center gap-2">
              <Shield size={12} className="text-emerald-400" />
              Session authenticated via JWT token
            </div>
            <div className="flex items-center gap-2">
              <Shield size={12} className="text-emerald-400" />
              All API requests transmitted over HTTPS in production
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="glass-card p-6 border-rose-500/20">
          <h2 className="font-semibold text-rose-400 text-sm mb-4">Danger Zone</h2>
          <button
            onClick={handleLogout}
            className="btn-danger w-full justify-center py-2.5"
          >
            <LogOut size={14} />
            Sign Out of All Sessions
          </button>
          <p className="text-xs text-slate-600 mt-2 text-center">
            This will invalidate your current session token.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
