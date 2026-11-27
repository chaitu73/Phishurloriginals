import { FormEvent, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Shield } from 'lucide-react';
import { authApi } from '@/services/api';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      await authApi.resetPassword({ token, password });
      navigate('/login', { replace: true, state: { passwordReset: true } });
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'This reset link is invalid or has expired. Request a new one.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#E4EBD2] px-4 py-10">
      <section className="w-full max-w-md rounded-[28px] border border-black/10 bg-[#E4EBD2] p-7 shadow-[0_28px_90px_rgba(23,28,28,0.18)] sm:p-10">
        <Link to="/login" className="mb-9 inline-flex items-center gap-2 text-sm font-medium text-[#171C1C] hover:text-[#171C1C]">
          <ArrowLeft size={16} />
          Back to sign in
        </Link>

        <div className="mb-7 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#171C1C] text-[#E4EBD2]">
          <Shield size={21} />
        </div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#171C1C]">Account recovery</p>
        <h1 className="text-3xl font-semibold tracking-tight text-[#171C1C]">Set a new password</h1>
        <p className="mt-3 text-sm leading-6 text-[#171C1C]">
          Choose a new password for your phishurloriginals account.
        </p>

        {!token ? (
          <div role="alert" className="notice-text mt-7 rounded-xl border border-[#171C1C]/50 bg-[#E4EBD2] p-4 text-sm leading-6 text-[#171C1C]">
            This reset link is missing its token or is invalid.{' '}
            <Link to="/forgot-password" className="font-semibold underline decoration-[#171C1C] underline-offset-4">
              Request a new link
            </Link>
            .
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            {error && (
              <div role="alert" className="notice-text rounded-xl border border-[#171C1C]/50 bg-[#E4EBD2] p-3 text-sm text-[#171C1C]">
                {error}
              </div>
            )}
            <div>
              <label htmlFor="new-password" className="mb-2 block text-xs font-semibold text-[#171C1C]">New password</label>
              <input
                id="new-password"
                type="password"
                value={password}
                onChange={event => setPassword(event.target.value)}
                autoComplete="new-password"
                minLength={6}
                maxLength={100}
                required
                className="w-full rounded-xl border border-[#171C1C]/20 bg-[#E4EBD2] px-4 py-3 text-sm text-[#171C1C] focus:border-[#171C1C] focus:outline-none focus:ring-2 focus:ring-[#171C1C]/10"
              />
            </div>
            <div>
              <label htmlFor="confirm-password" className="mb-2 block text-xs font-semibold text-[#171C1C]">Confirm new password</label>
              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={event => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
                minLength={6}
                maxLength={100}
                required
                className="w-full rounded-xl border border-[#171C1C]/20 bg-[#E4EBD2] px-4 py-3 text-sm text-[#171C1C] focus:border-[#171C1C] focus:outline-none focus:ring-2 focus:ring-[#171C1C]/10"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center rounded-xl bg-[#171C1C] py-3 text-sm font-semibold text-[#E4EBD2] transition hover:bg-[#171C1C]/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? 'Updating password...' : 'Update password'}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
