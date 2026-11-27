import { FormEvent, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Shield } from 'lucide-react';
import { authApi } from '@/services/api';

export default function ForgotPasswordPage() {
  const location = useLocation();
  const initialEmail = (location.state as { email?: string } | null)?.email ?? '';
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [requestSubmitted, setRequestSubmitted] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await authApi.requestPasswordReset(email);
      setRequestSubmitted(true);
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'We could not send the reset email. Please try again later.');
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
        <h1 className="text-3xl font-semibold tracking-tight text-[#171C1C]">Forgot your password?</h1>
        <p className="mt-3 text-sm leading-6 text-[#171C1C]">
          Enter your account email and we’ll send a link to reset your password.
        </p>

        {requestSubmitted ? (
          <div role="status" className="notice-text mt-7 rounded-xl border border-[#171C1C]/40 bg-[#E4EBD2] p-4 text-sm leading-6 text-[#171C1C]">
            <div className="mb-2 flex items-center gap-2 font-semibold">
              <CheckCircle2 size={17} className="text-[#171C1C]" />
              Check your email
            </div>
            If an account exists for that email, a password reset link has been sent.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            {error && (
              <div role="alert" className="notice-text rounded-xl border border-[#171C1C]/50 bg-[#E4EBD2] p-3 text-sm text-[#171C1C]">
                {error}
              </div>
            )}
            <div>
              <label htmlFor="reset-email" className="mb-2 block text-xs font-semibold text-[#171C1C]">Email address</label>
              <input
                id="reset-email"
                type="email"
                value={email}
                onChange={event => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="w-full rounded-xl border border-[#171C1C]/20 bg-[#E4EBD2] px-4 py-3 text-sm text-[#171C1C] placeholder:text-[#171C1C]/60 focus:border-[#171C1C] focus:outline-none focus:ring-2 focus:ring-[#171C1C]/10"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center rounded-xl bg-[#171C1C] py-3 text-sm font-semibold text-[#E4EBD2] transition hover:bg-[#171C1C]/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? 'Sending...' : 'Send reset link'}
            </button>
          </form>
        )}

        <p className="mt-7 text-center text-sm text-[#171C1C]">
          Remembered it?{' '}
          <Link to="/login" className="font-semibold text-[#171C1C] underline decoration-[#171C1C] underline-offset-4">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
