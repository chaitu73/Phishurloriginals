import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Shield, Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';
import { authApi } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { GoogleSignInButton } from '@/components/GoogleSignInButton';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/dashboard';
  const passwordReset = (location.state as { passwordReset?: boolean } | null)?.passwordReset === true;

  const handleGoogleAuthenticated = (data: Parameters<typeof login>[0]) => {
    login(data);
    navigate(from, { replace: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Email and password are required.');
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      const data = await authApi.login({ email, password });
      login(data);
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Invalid email or password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#E4EBD2] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto flex min-h-[760px] w-full max-w-[1000px] overflow-hidden rounded-[32px] border border-[#171C1C]/10 bg-[#E4EBD2] shadow-[0_24px_80px_rgba(23,28,28,0.18)] md:grid md:grid-cols-[0.94fr_1.06fr]">
        <aside className="relative hidden overflow-hidden bg-[#171C1C] p-8 text-[#E4EBD2] md:flex md:flex-col md:justify-between lg:p-10">
        <div className="absolute -right-28 top-16 h-72 w-72 rounded-full border border-[#E4EBD2]/10" />
        <div className="absolute -right-20 top-36 h-52 w-52 rounded-full border border-[#E4EBD2]/15" />
        <div className="absolute -left-16 bottom-20 h-60 w-60 rounded-full border border-[#E4EBD2]/10" />
        <div className="absolute -left-6 bottom-12 h-48 w-48 rounded-full border border-[#E4EBD2]/10" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E4EBD2] text-[#171C1C] shadow-inner shadow-[#171C1C]/10">
              <Shield size={22} strokeWidth={2.2} />
            </div>
            <div className="text-[2.2rem] font-semibold leading-none tracking-[-0.06em]">
              phishurloriginals
            </div>
          </div>

          <div className="relative z-10 ml-2 max-w-sm pb-12">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#E4EBD2]/20 bg-[#E4EBD2]/[0.04] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#E4EBD2]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E4EBD2]" />
              A clearer view of every link
            </div>
            <h2 className="text-[4.2rem] font-semibold leading-[0.9] tracking-[-0.065em] text-[#E4EBD2]">
              Pause.
              <br />
              Check the link.
              <br />
              Browse with
              <br />
              care.
            </h2>
          </div>

          <div className="relative z-10 flex items-center gap-3 border-t border-white/10 pt-5 text-xs uppercase tracking-[0.12em] text-[#E4EBD2]">
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10">
              <Shield size={14} />
            </span>
            Thoughtful checks. Safer decisions.
          </div>
        </aside>

        <main className="flex items-center justify-center px-6 py-8 sm:px-10 lg:px-12">
          <div className="w-full max-w-[500px]">
            <div className="mb-6">
              <p className="mb-3 text-[0.82rem] font-semibold uppercase tracking-[0.22em] text-[#171C1C]">
                Your security workspace
              </p>
              <h1 className="text-[4.1rem] font-semibold leading-none tracking-[-0.065em] text-[#171C1C]">
                Welcome back
              </h1>
              <p className="mt-3 text-[1.15rem] text-[#171C1C]">
                Sign in to your phishurloriginals account
              </p>
            </div>

            {error && (
              <div className="notice-text mb-7 flex items-center gap-3 rounded-2xl border border-[#171C1C]/20 bg-[#E4EBD2] p-4 text-[1.15rem] leading-relaxed text-[#171C1C] shadow-[inset_0_0_0_1px_rgba(23,28,28,0.02)] animate-fadeIn">
                <span className="mt-0.5 flex h-6 w-6 items-center justify-center rounded-full border border-[#171C1C]/50 text-[#171C1C]">
                  <AlertCircle size={16} />
                </span>
                {error}
              </div>
            )}

            {passwordReset && (
              <div role="status" className="notice-text mb-5 flex items-center gap-2 rounded-xl border border-[#171C1C]/40 bg-[#E4EBD2] p-3 text-sm text-[#171C1C]">
                <CheckCircle2 size={16} className="text-[#171C1C]" />
                Password updated. Sign in with your new password.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-[1.05rem] font-medium text-[#171C1C]">Email address</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#171C1C]/20 bg-[#E4EBD2] px-4 py-4 text-[1.05rem] text-[#171C1C] shadow-[inset_0_1px_0_rgba(228,235,210,0.6)] transition focus:border-[#171C1C] focus:outline-none focus:ring-2 focus:ring-[#171C1C]/10"
                  autoComplete="email"
                />
              </div>

              <div>
                <label className="mb-2 block text-[1.05rem] font-medium text-[#171C1C]">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-[#171C1C]/20 bg-[#E4EBD2] px-4 py-4 pr-12 text-[1.05rem] text-[#171C1C] shadow-[inset_0_1px_0_rgba(228,235,210,0.6)] transition focus:border-[#171C1C] focus:outline-none focus:ring-2 focus:ring-[#171C1C]/10"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-[#171C1C]/20 bg-[#E4EBD2] p-2 text-[#171C1C] transition hover:text-[#171C1C]"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                <div className="mt-3 text-right">
                  <Link
                    to="/forgot-password"
                    state={{ email }}
                    className="inline-block text-[0.92rem] font-semibold text-[#171C1C] underline decoration-[#171C1C] underline-offset-4 hover:text-[#171C1C]"
                  >
                    Forgot password?
                  </Link>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#171C1C] py-3.5 text-lg font-semibold text-[#E4EBD2] transition hover:bg-[#171C1C] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isLoading ? (
                  <div className="h-4 w-4 rounded-full border-2 border-[#E4EBD2]/30 border-t-[#E4EBD2] animate-spin" />
                ) : null}
                {isLoading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            <div className="my-5 flex items-center gap-3 text-xs text-[#171C1C]">
              <span className="h-px flex-1 bg-[#171C1C]" />
              or continue with
              <span className="h-px flex-1 bg-[#171C1C]" />
            </div>
            <GoogleSignInButton
              onAuthenticated={handleGoogleAuthenticated}
              onError={setError}
              onLoadingChange={setIsLoading}
              disabled={isLoading}
            />

            <p className="mt-5 text-center text-sm text-[#171C1C]">
              New to phishurloriginals?{' '}
              <Link
                to="/register"
                className="font-semibold text-[#171C1C] underline decoration-[#171C1C] underline-offset-4 hover:decoration-[#171C1C]"
              >
                Create an account
              </Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
