import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Shield, Scan, LayoutDashboard, History, BookOpen, Upload, User, Settings,
  LogOut, Menu, X, QrCode, Globe2, BrainCircuit, BarChart3, Bell,
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

const navItems = [
  { icon: LayoutDashboard, label: 'Overview', href: '/dashboard' },
  { icon: Scan, label: 'URL Scanner', href: '/scan' },
  { icon: Upload, label: 'Bulk Scanner', href: '/bulk-scan' },
];

const mainNavItems = [
  ...navItems,
];

const moreNavItems = [
  { icon: QrCode, label: 'QR Scanner', href: '/qr-scanner' },
  { icon: Globe2, label: 'Domain Intelligence', href: '/domain-intelligence' },
  { icon: BrainCircuit, label: 'AI Explainability', href: '/ai-explainability' },
  { icon: History, label: 'Scan History', href: '/history' },
  { icon: BarChart3, label: 'Analytics', href: '/analytics' },
  { icon: Bell, label: 'Threat Alerts', href: '/threat-alerts' },
  { icon: BookOpen, label: 'Awareness Center', href: '/education' },
  { icon: Settings, label: 'Settings', href: '/settings' },
];

export function Navbar({ variant = 'warm' }: { variant?: 'default' | 'warm' }) {
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const warm = variant === 'warm';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className={`sticky top-0 z-50 backdrop-blur-md ${warm ? 'bg-[#E4EBD2]/95 border-b border-[#171C1C]/10' : 'bg-[#E4EBD2]/95 border-b border-[#171C1C]'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center shadow-sm transition-all duration-200 ${warm ? 'bg-[#171C1C] text-[#E4EBD2]' : 'bg-gradient-to-br from-indigo-500 to-emerald-500 text-white group-hover:shadow-indigo-500/20'}`}>
              <Shield className="w-4 h-4" size={15} />
            </div>
            <span className={`font-bold text-sm tracking-tight ${warm ? 'text-[#171C1C]' : 'text-slate-100'}`}>phishurloriginals</span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1">
            {mainNavItems.map(({ icon: Icon, label, href }) => (
              <Link
                key={href}
                to={href}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150',
                  location.pathname === href
                    ? warm ? 'bg-[#171C1C] text-[#E4EBD2] font-semibold' : 'bg-indigo-500/15 text-indigo-300 font-semibold border border-indigo-500/20'
                    : warm ? 'text-[#171C1C] hover:text-[#171C1C] hover:bg-[#E4EBD2]' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                )}
              >
                <Icon size={14} />
                {label}
              </Link>
            ))}
            <div className="relative">
              <button
                type="button"
                onClick={() => setMoreOpen(open => !open)}
                className={`ml-1 flex h-9 w-9 items-center justify-center rounded-lg border transition-all ${warm ? 'border-[#171C1C]/15 text-[#171C1C] hover:bg-[#171C1C]/5' : 'border-white/10 text-slate-300 hover:bg-white/5'}`}
                aria-label="Open more navigation"
                aria-expanded={moreOpen}
              >
                <Menu size={17} />
              </button>
              {moreOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Close more navigation"
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={() => setMoreOpen(false)}
                  />
                  <div className={`absolute right-0 top-12 z-50 w-64 rounded-2xl border p-2 shadow-2xl ${warm ? 'border-[#171C1C]/15 bg-[#E4EBD2]' : 'border-white/10 bg-slate-900'}`}>
                    <p className={`px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] ${warm ? 'text-[#171C1C]/60' : 'text-slate-500'}`}>More modules</p>
                    {moreNavItems.map(({ icon: Icon, label, href }) => (
                      <Link
                        key={href}
                        to={href}
                        onClick={() => setMoreOpen(false)}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium ${location.pathname === href ? (warm ? 'bg-[#171C1C] text-[#E4EBD2]' : 'bg-cyan-500/15 text-cyan-300') : (warm ? 'text-[#171C1C] hover:bg-[#171C1C]/5' : 'text-slate-300 hover:bg-white/5')}`}
                      >
                        <Icon size={15} />
                        {label}
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </div>
            {isAdmin && (
              <Link
                to="/admin"
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150',
                  location.pathname.startsWith('/admin')
                    ? warm ? 'bg-[#171C1C] text-[#E4EBD2] font-semibold' : 'bg-emerald-500/15 text-emerald-300 font-semibold border border-emerald-500/20'
                    : warm ? 'text-[#171C1C] hover:text-[#171C1C] hover:bg-[#E4EBD2]' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                )}
              >
                Admin
              </Link>
            )}
          </div>

          {/* User Actions */}
          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/scan"
                  className={warm
                    ? 'flex items-center gap-2 rounded-lg bg-[#171C1C] px-4 py-1.5 text-xs font-medium text-[#E4EBD2] transition hover:bg-[#171C1C]'
                    : 'btn-primary text-xs py-1.5'}
                >
                  <Scan size={13} />
                  Analyze URL
                </Link>
                <div className="relative group">
                  <button className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-transparent transition-all duration-150 ${warm ? 'hover:bg-[#E4EBD2] hover:border-[#171C1C]' : 'hover:bg-white/5 hover:border-white/10'}`}>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${warm ? 'bg-[#171C1C] text-[#E4EBD2]' : 'bg-gradient-to-br from-indigo-500 to-emerald-500 text-white'}`}>
                      {user.name[0].toUpperCase()}
                    </div>
                    <span className={`text-xs font-medium ${warm ? 'text-[#171C1C]' : 'text-slate-300'}`}>{user.name.split(' ')[0]}</span>
                  </button>
                  {/* Dropdown Menu */}
                  <div className={`absolute right-0 top-full mt-1.5 w-44 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 p-1.5 ${warm ? 'bg-[#E4EBD2] border border-[#171C1C]' : 'bg-[#E4EBD2] border border-[#171C1C]'}`}>
                    <Link to="/profile" className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs ${warm ? 'text-[#171C1C] hover:bg-[#E4EBD2]' : 'text-slate-300 hover:bg-white/5'}`}>
                      <User size={13} /> Profile
                    </Link>
                    <Link to="/settings" className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs ${warm ? 'text-[#171C1C] hover:bg-[#E4EBD2]' : 'text-slate-300 hover:bg-white/5'}`}>
                      <Settings size={13} /> Settings
                    </Link>
                    <hr className={`my-1 ${warm ? 'border-[#171C1C]' : 'border-white/10'}`} />
                    <button
                      onClick={handleLogout}
                      className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs ${warm ? 'text-rose-800 hover:bg-rose-50' : 'text-rose-400 hover:bg-rose-500/10'}`}
                    >
                      <LogOut size={13} /> Sign Out
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn-secondary text-xs py-1.5">Login</Link>
                <Link to="/register" className="btn-primary text-xs py-1.5">Get Started</Link>
              </div>
            )}
          </div>

          {/* Mobile Actions */}
          <div className="md:hidden flex items-center gap-2">
            {!user && (
              <Link to="/login" className="btn-secondary text-xs py-1.5">
                Login
              </Link>
            )}
            <button
              className={`p-1.5 rounded-lg ${warm ? 'hover:bg-[#E4EBD2] text-[#171C1C]' : 'hover:bg-white/5 text-slate-400'}`}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className={`md:hidden border-t p-3 space-y-1 animate-fadeIn ${warm ? 'border-[#171C1C] bg-[#E4EBD2]' : 'border-[#171C1C] bg-[#E4EBD2]'}`}>
          {[...mainNavItems, ...moreNavItems].map(({ icon: Icon, label, href }) => (
            <Link
              key={href}
              to={href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors',
                location.pathname === href
                  ? warm ? 'bg-[#171C1C] text-[#E4EBD2]' : 'bg-indigo-500/15 text-indigo-300'
                  : warm ? 'text-[#171C1C] hover:bg-[#E4EBD2]' : 'text-slate-300 hover:bg-white/5'
              )}
            >
              <Icon size={15} />
              {label}
            </Link>
          ))}
          <hr className={`my-2 ${warm ? 'border-[#171C1C]' : 'border-white/10'}`} />
          {user ? (
            <button
              onClick={() => { handleLogout(); setMobileOpen(false); }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs ${warm ? 'text-rose-800 hover:bg-rose-50' : 'text-rose-400 hover:bg-rose-500/10'}`}
            >
              <LogOut size={15} /> Sign Out
            </button>
          ) : (
            <div className="flex gap-2 pt-1">
              <Link to="/login" className="flex-1 btn-secondary justify-center py-2 text-xs" onClick={() => setMobileOpen(false)}>Login</Link>
              <Link to="/register" className="flex-1 btn-primary justify-center py-2 text-xs" onClick={() => setMobileOpen(false)}>Get Started</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
