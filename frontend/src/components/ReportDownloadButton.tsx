import { useState, type FormEvent, type ReactNode } from 'react';
import { Download, X } from 'lucide-react';
import { reportApi } from '@/services/api';

export function ReportDownloadButton({
  scanId,
  className,
  children,
}: {
  scanId: number;
  className: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await reportApi.downloadReport(scanId, phoneNumber.trim());
      setOpen(false);
      setPhoneNumber('');
    } catch {
      setError('The PDF could not be generated. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        {children}
      </button>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4" role="presentation">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-contact-title"
            className="w-full max-w-md rounded-2xl border border-[#171C1C]/15 bg-[#E4EBD2] p-6 text-[#171C1C] shadow-2xl"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#171C1C]/60">Personal details</p>
                <h2 id="report-contact-title" className="mt-1 text-xl font-semibold">Prepare your PDF report</h2>
                <p className="mt-2 text-sm text-[#171C1C]/70">Your account name and email will be included. Add a phone number for the report.</p>
              </div>
              <button
                type="button"
                onClick={() => { setOpen(false); setError(''); }}
                aria-label="Close dialog"
                className="rounded-lg p-2 hover:bg-[#171C1C]/5"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <label htmlFor="report-phone" className="mb-2 block text-sm font-medium">Phone number</label>
              <input
                id="report-phone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                required
                maxLength={20}
                pattern="^\+?[0-9() .-]{7,20}$"
                title="Enter a valid phone number"
                value={phoneNumber}
                onChange={event => setPhoneNumber(event.target.value)}
                placeholder="+1 555 123 4567"
                className="w-full rounded-xl border border-[#171C1C]/20 bg-white/60 px-3 py-3 text-sm outline-none focus:border-[#171C1C]"
              />
              {error && <p role="alert" className="mt-3 text-sm text-rose-800">{error}</p>}
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => { setOpen(false); setError(''); }}
                  className="rounded-xl border border-[#171C1C]/20 px-4 py-2.5 text-sm font-medium hover:bg-[#171C1C]/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#171C1C] px-4 py-2.5 text-sm font-semibold text-[#E4EBD2] disabled:opacity-60"
                >
                  <Download size={15} />
                  {loading ? 'Generating…' : 'Download PDF'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
