import { useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { ArrowRight, Building2, LoaderCircle, Mail, MessageSquare, Phone, Tag, UserRound } from 'lucide-react';
import { contactApi } from '@/services/api';
import type { ContactRequest } from '@/types';

const EMPTY_FORM: ContactRequest = {
  name: '',
  email: '',
  phone: '',
  organization: '',
  inquiryType: '',
  subject: '',
  query: '',
};

export function ContactSection() {
  const [form, setForm] = useState<ContactRequest>(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [submissionStatus, setSubmissionStatus] = useState<'success' | 'error' | null>(null);

  const updateField = (field: keyof ContactRequest, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setFeedback('');
    setSubmissionStatus(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setFeedback('');
    setSubmissionStatus(null);

    try {
      const response = await contactApi.submit(form);
      setFeedback(response.message);
      setSubmissionStatus('success');
      setForm(EMPTY_FORM);
    } catch (error) {
      const message = isAxiosError<{ message?: string }>(error) && error.response?.data?.message
        ? error.response.data.message
        : 'We could not send your message. Please try again later.';
      setFeedback(message);
      setSubmissionStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="scroll-mt-24 bg-brand-white py-20 text-brand-midnight sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="max-w-lg">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-midnight">Contact</p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Contact Us</h2>
          <p className="mt-5 text-base leading-7 text-brand-midnight/75">
            Have a question, suggestion, or project enquiry? Send us a message and our team will get back to you.
          </p>
          <a
            href="mailto:phishurloriginals@gmail.com"
            className="mt-8 inline-flex items-center gap-3 text-sm font-medium text-brand-midnight transition-colors hover:text-brand-midnight/70"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-midnight text-brand-white">
              <Mail size={18} />
            </span>
            phishurloriginals@gmail.com
          </a>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-brand-midnight/15 bg-brand-white p-5 shadow-sm sm:p-8"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="mb-2 block text-sm font-medium text-brand-midnight">Name</label>
              <div className="relative">
                <UserRound size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-midnight/50" />
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={100}
                  value={form.name}
                  onChange={(event) => updateField('name', event.target.value)}
                  className="w-full rounded-lg border border-brand-midnight/20 bg-brand-white py-3 pl-10 pr-3 text-sm text-brand-midnight outline-none transition focus:border-brand-midnight focus:ring-2 focus:ring-brand-midnight/15"
                  placeholder="Your name"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-email" className="mb-2 block text-sm font-medium text-brand-midnight">Email</label>
              <div className="relative">
                <Mail size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-midnight/50" />
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  value={form.email}
                  onChange={(event) => updateField('email', event.target.value)}
                  className="w-full rounded-lg border border-brand-midnight/20 bg-brand-white py-3 pl-10 pr-3 text-sm text-brand-midnight outline-none transition focus:border-brand-midnight focus:ring-2 focus:ring-brand-midnight/15"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="contact-phone" className="mb-2 block text-sm font-medium text-brand-midnight">Phone number</label>
              <div className="relative">
                <Phone size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-midnight/50" />
                <input
                  id="contact-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  required
                  maxLength={20}
                  pattern="^\+?[0-9() .-]{7,20}$"
                  title="Enter a valid phone number"
                  value={form.phone}
                  onChange={(event) => updateField('phone', event.target.value)}
                  className="w-full rounded-lg border border-brand-midnight/20 bg-brand-white py-3 pl-10 pr-3 text-sm text-brand-midnight outline-none transition focus:border-brand-midnight focus:ring-2 focus:ring-brand-midnight/15"
                  placeholder="+1 555 123 4567"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-organization" className="mb-2 block text-sm font-medium text-brand-midnight">Organization <span className="text-brand-midnight/50">(optional)</span></label>
              <div className="relative">
                <Building2 size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-midnight/50" />
                <input
                  id="contact-organization"
                  name="organization"
                  type="text"
                  autoComplete="organization"
                  maxLength={150}
                  value={form.organization}
                  onChange={(event) => updateField('organization', event.target.value)}
                  className="w-full rounded-lg border border-brand-midnight/20 bg-brand-white py-3 pl-10 pr-3 text-sm text-brand-midnight outline-none transition focus:border-brand-midnight focus:ring-2 focus:ring-brand-midnight/15"
                  placeholder="Company or institution"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-inquiry-type" className="mb-2 block text-sm font-medium text-brand-midnight">Inquiry type</label>
              <div className="relative">
                <Tag size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-midnight/50" />
                <select
                  id="contact-inquiry-type"
                  name="inquiryType"
                  required
                  value={form.inquiryType}
                  onChange={(event) => updateField('inquiryType', event.target.value)}
                  className="w-full appearance-none rounded-lg border border-brand-midnight/20 bg-brand-white py-3 pl-10 pr-3 text-sm text-brand-midnight outline-none transition focus:border-brand-midnight focus:ring-2 focus:ring-brand-midnight/15"
                >
                  <option value="">Select inquiry type</option>
                  <option value="General question">General question</option>
                  <option value="Technical support">Technical support</option>
                  <option value="Feedback">Feedback</option>
                  <option value="Project enquiry">Project enquiry</option>
                  <option value="Security concern">Security concern</option>
                </select>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="contact-subject" className="mb-2 block text-sm font-medium text-brand-midnight">Subject</label>
              <div className="relative">
                <MessageSquare size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-midnight/50" />
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  maxLength={200}
                  value={form.subject}
                  onChange={(event) => updateField('subject', event.target.value)}
                  className="w-full rounded-lg border border-brand-midnight/20 bg-brand-white py-3 pl-10 pr-3 text-sm text-brand-midnight outline-none transition focus:border-brand-midnight focus:ring-2 focus:ring-brand-midnight/15"
                  placeholder="Brief summary of your message"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="contact-query" className="mb-2 block text-sm font-medium text-brand-midnight">Query</label>
              <div className="relative">
                <MessageSquare size={17} className="pointer-events-none absolute left-3.5 top-3.5 text-brand-midnight/50" />
                <textarea
                  id="contact-query"
                  name="query"
                  required
                  maxLength={2000}
                  rows={5}
                  value={form.query}
                  onChange={(event) => updateField('query', event.target.value)}
                  className="w-full resize-y rounded-lg border border-brand-midnight/20 bg-brand-white py-3 pl-10 pr-3 text-sm text-brand-midnight outline-none transition focus:border-brand-midnight focus:ring-2 focus:ring-brand-midnight/15"
                  placeholder="How can we help?"
                />
              </div>
            </div>
          </div>

          {feedback && (
            <p
              className={`mt-5 text-sm ${submissionStatus === 'success' ? 'text-brand-midnight' : 'text-brand-midnight/70'}`}
              role={submissionStatus === 'error' ? 'alert' : 'status'}
            >
              {feedback}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-brand-midnight px-5 py-3 text-sm font-semibold text-brand-white transition-colors hover:bg-brand-midnight/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-midnight focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                Sending...
              </>
            ) : (
              <>
                Send message
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
