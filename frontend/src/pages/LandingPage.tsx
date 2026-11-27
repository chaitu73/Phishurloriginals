import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Check,
  Cpu,
  Eye,
  Globe,
  Link2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { LandingFooter, LandingNavbar } from '@/components/LandingChrome';

const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Intelligent Phishing Detection',
    description: 'Recognizes suspicious URL patterns and warning signs commonly associated with phishing attempts.',
    accent: 'bg-brand-teal/10 text-brand-teal',
  },
  {
    icon: Cpu,
    title: 'Machine Learning-Based Analysis',
    description: 'Applies learned patterns to assess URLs and relevant website signals in a consistent way.',
    accent: 'bg-brand-violet/15 text-brand-violet',
  },
  {
    icon: Eye,
    title: 'Malicious Website Identification',
    description: 'Helps surface deceptive pages, look-alike domains, and suspicious website behavior.',
    accent: 'bg-brand-coral/10 text-brand-coral',
  },
  {
    icon: Globe,
    title: 'Safer Internet Experience',
    description: 'Turns technical signals into useful awareness that supports safer browsing decisions.',
    accent: 'bg-brand-teal/10 text-brand-teal',
  },
  {
    icon: Link2,
    title: 'Domain & URL Intelligence',
    description: 'Highlights address patterns such as unusual subdomains, spelling changes, and suspicious URL structure.',
    accent: 'bg-brand-violet/15 text-brand-violet',
  },
  {
    icon: AlertTriangle,
    title: 'Explainable Risk Insights',
    description: 'Presents useful signals behind a risk assessment so users can review more than a single verdict.',
    accent: 'bg-brand-coral/10 text-brand-coral',
  },
];

const PROCESS_STEPS = [
  {
    number: '01',
    icon: Link2,
    title: 'URL Submission',
    description: 'A user submits a web address on the separate Check URL page.',
  },
  {
    number: '02',
    icon: Cpu,
    title: 'Feature Extraction and ML Analysis',
    description: 'The system examines URL features and evaluates them against learned patterns.',
  },
  {
    number: '03',
    icon: ShieldCheck,
    title: 'Safe or Phishing Classification',
    description: 'A clear classification helps users review the result and choose their next step.',
  },
];

const BENEFITS = [
  'Improved online security awareness',
  'Machine learning-based detection',
  'Identification of suspicious URLs',
  'Simple and accessible user experience',
];

const WARNING_SIGNS = [
  {
    icon: Globe,
    title: 'Look beyond the logo',
    description: 'Read the entire address. Extra words, swapped letters, or unusual endings can be easy to miss.',
    accent: 'bg-brand-teal/10 text-brand-teal',
  },
  {
    icon: AlertTriangle,
    title: 'Pause when a message feels urgent',
    description: 'Unexpected threats or deadlines are a reason to slow down before opening a link.',
    accent: 'bg-brand-coral/10 text-brand-coral',
  },
  {
    icon: Lock,
    title: 'Choose a trusted route',
    description: 'Open the official app or use a saved address instead of following a surprise link.',
    accent: 'bg-brand-violet/10 text-brand-violet',
  },
];

function CybersecurityIllustration() {
  return (
    <div
      role="img"
      aria-label="Illustration of a suspicious website, a warning email, and a protective shield"
      className="relative mx-auto w-full max-w-[590px] px-4 py-10 sm:px-8"
    >
      <div className="absolute inset-x-10 top-16 bottom-16 rounded-full bg-brand-teal/5 blur-3xl" aria-hidden="true" />

      <div className="absolute left-0 top-10 z-20 hidden w-48 rounded-xl border border-brand-white/15 bg-brand-slate p-4 shadow-xl shadow-black/20 sm:block">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-coral/10 text-brand-coral">
            <Mail size={18} />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-brand-white">Urgent message</p>
            <p className="mt-1 text-[10px] leading-4 text-brand-white/70">A familiar tactic used to rush a click.</p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2 border-t border-brand-white/10 pt-3 text-[10px] font-medium text-brand-coral">
          <AlertTriangle size={12} />
          Unverified sender
        </div>
      </div>

      <div className="absolute right-0 top-16 z-20 hidden w-44 rounded-xl border border-brand-teal/20 bg-brand-midnight p-4 shadow-xl shadow-black/20 sm:block">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-teal/10 text-brand-teal">
            <ShieldCheck size={19} />
          </span>
          <div>
            <p className="text-xs font-semibold text-brand-white">Identity check</p>
            <p className="mt-1 text-[10px] text-brand-white/70">Look beyond the logo</p>
          </div>
        </div>
      </div>

      <div className="relative z-10 rounded-[24px] border border-brand-white/15 bg-brand-slate p-3 shadow-2xl shadow-black/25 sm:p-4">
        <div className="overflow-hidden rounded-[16px] border border-brand-midnight/15 bg-brand-white text-brand-midnight">
          <div className="flex items-center gap-3 border-b border-brand-midnight/10 bg-brand-midnight/5 px-4 py-3">
            <div className="flex shrink-0 gap-1.5" aria-hidden="true">
              <span className="h-2 w-2 rounded-full bg-brand-coral" />
              <span className="h-2 w-2 rounded-full bg-brand-white/60" />
              <span className="h-2 w-2 rounded-full bg-brand-teal" />
            </div>
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-md border border-brand-midnight/15 bg-brand-white px-2.5 py-1.5">
              <Lock size={12} className="shrink-0 text-brand-midnight/60" />
              <span className="truncate font-mono text-[9px] text-brand-midnight/70 sm:text-[10px]">
                account-verification.example
              </span>
              <AlertTriangle size={13} className="ml-auto shrink-0 text-brand-coral" />
            </div>
          </div>

          <div className="grid gap-5 p-5 sm:grid-cols-[1fr_0.78fr] sm:p-7">
            <div>
              <div className="mb-5 flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-midnight/5 text-brand-midnight/70">
                  <Globe size={15} />
                </span>
                <span className="text-xs font-semibold text-brand-midnight">Northstar Account</span>
              </div>
              <p className="text-lg font-semibold tracking-tight text-brand-midnight sm:text-xl">
                Account access update
              </p>
              <p className="mt-2 max-w-xs text-xs leading-5 text-brand-midnight/70">
                Review the request carefully before sharing personal information.
              </p>
              <div className="mt-5 space-y-2.5" aria-hidden="true">
                <div className="h-9 rounded-md border border-brand-midnight/15 bg-brand-white px-3 py-2">
                  <div className="h-1.5 w-20 rounded bg-brand-midnight/10" />
                </div>
                <div className="h-9 rounded-md border border-brand-midnight/15 bg-brand-white px-3 py-2">
                  <div className="h-1.5 w-28 rounded bg-brand-midnight/10" />
                </div>
                <div className="flex h-9 items-center justify-center rounded-md bg-brand-midnight text-[10px] font-semibold text-brand-white">
                  Continue
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-brand-coral/20 bg-brand-midnight/5 p-4">
              <div className="flex items-center gap-2 text-brand-coral">
                <AlertTriangle size={15} />
                <span className="text-[10px] font-semibold uppercase tracking-[0.1em]">Review this page</span>
              </div>
              <p className="mt-4 text-sm font-semibold text-brand-midnight">The address does not match.</p>
              <p className="mt-2 text-xs leading-5 text-brand-midnight/70">
                A familiar design can still lead to an unfamiliar destination.
              </p>
              <div className="mt-5 flex items-center gap-2 border-t border-brand-coral/15 pt-3 text-[10px] font-medium text-brand-midnight/70">
                <Link2 size={13} className="text-brand-coral" />
                Check the full domain
              </div>
            </div>
          </div>
        </div>
        <div className="mx-auto mt-3 h-3 w-24 rounded-b-lg bg-brand-midnight" aria-hidden="true" />
        <div className="mx-auto mt-1 h-1.5 w-36 rounded-full bg-brand-midnight/80" aria-hidden="true" />
      </div>

      <div className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border border-brand-white/15 bg-brand-midnight px-3 py-2 text-[10px] text-brand-white/70 shadow-lg sm:bottom-7">
        <span className="h-1.5 w-1.5 rounded-full bg-brand-teal" />
        Fictional example · No live sites
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-brand-midnight font-sans text-brand-white">
      <LandingNavbar />

      <main>
        <section id="home" className="relative overflow-hidden bg-brand-midnight">
          <div className="absolute inset-y-0 right-0 hidden w-[47%] border-l border-brand-white/5 lg:block" aria-hidden="true" />
          <div className="mx-auto grid min-h-[660px] max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:gap-8 lg:py-20">
            <div className="relative z-10 max-w-2xl">
              <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-brand-teal/25 bg-brand-teal/5 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-teal sm:text-[11px]">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-teal" />
                Cybersecurity <span className="text-brand-white/70">|</span> Smart Web Protection
              </div>

              <h1 className="max-w-2xl text-[2.7rem] font-semibold leading-[1.08] tracking-[-0.045em] text-brand-white sm:text-6xl lg:text-[4.25rem]">
                Detect the Fake.
                <span className="mt-1 block text-brand-teal">Protect the Real.</span>
              </h1>

              <p className="mt-7 max-w-xl text-base leading-7 text-brand-white/70 sm:text-lg sm:leading-8">
                Explore a smarter way to stay safe online. PhishURLOriginals uses machine learning techniques to identify phishing URLs and suspicious websites, helping users make safer browsing decisions.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <a
                  href="#features"
                  className="inline-flex items-center gap-2 rounded-lg bg-brand-teal px-5 py-3 text-sm font-semibold text-brand-midnight transition-all hover:-translate-y-0.5 hover:bg-brand-teal/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-2 focus-visible:ring-offset-brand-midnight"
                >
                  Explore Features
                  <ArrowRight size={16} />
                </a>
                <a
                  href="#about"
                  className="inline-flex items-center gap-2 rounded-lg border border-brand-white/20 px-5 py-3 text-sm font-semibold text-brand-white transition-colors hover:border-brand-teal/50 hover:bg-brand-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal"
                >
                  Discover Our Project
                  <ArrowDownRight size={16} className="text-brand-teal" />
                </a>
              </div>

              <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-brand-white/10 pt-6 text-xs text-brand-white/70">
                <span className="inline-flex items-center gap-2"><Check size={14} className="text-brand-teal" /> Research-led approach</span>
                <span className="inline-flex items-center gap-2"><Check size={14} className="text-brand-teal" /> Clear security signals</span>
                <span className="inline-flex items-center gap-2"><Check size={14} className="text-brand-teal" /> Awareness first</span>
              </div>
            </div>

            <CybersecurityIllustration />
          </div>
        </section>

        <section id="about" className="scroll-mt-24 bg-brand-white py-20 text-brand-midnight sm:py-24">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-20">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-midnight">About the project</p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">About PhishURLOriginals</h2>
              <p className="mt-6 max-w-2xl text-base leading-7 text-brand-midnight/75">
                PhishURLOriginals is a machine-learning-based phishing detection project designed to identify malicious URLs and fraudulent websites. The project aims to improve online safety by recognizing suspicious web addresses and helping users avoid phishing threats.
              </p>
            </div>

            <div className="rounded-2xl border border-brand-midnight/15 bg-brand-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center justify-between gap-4 border-b border-brand-midnight/10 pb-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-midnight/70">Project focus</p>
                  <p className="mt-2 text-lg font-semibold text-brand-midnight">Safer decisions online</p>
                </div>
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-midnight/5 text-brand-midnight">
                  <ShieldCheck size={24} strokeWidth={1.8} />
                </span>
              </div>
              <div className="mt-5 space-y-4">
                {[
                  'Recognize suspicious web addresses',
                  'Assess patterns linked to fraudulent pages',
                  'Communicate findings in an accessible way',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3 text-sm leading-6 text-brand-midnight/80">
                    <Check size={16} className="mt-1 shrink-0 text-brand-midnight" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
              <p className="mt-6 border-t border-brand-midnight/10 pt-5 text-xs leading-5 text-brand-midnight/65">
                Developed as project with an emphasis on practical cybersecurity awareness.
              </p>
            </div>
          </div>
        </section>

        <section id="features" className="scroll-mt-24 bg-brand-slate py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-teal">Core capabilities</p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-brand-white sm:text-4xl">
                Thoughtful tools for a safer web.
              </h2>
              <p className="mt-4 text-sm leading-6 text-brand-white/70 sm:text-base">
                A focused set of capabilities designed to make phishing signals easier to understand.
              </p>
            </div>

            <div className="mt-11 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, description, accent }) => (
                <article
                  key={title}
                  className="group min-h-[230px] rounded-2xl border border-brand-white/10 bg-brand-midnight/60 p-6 transition-all duration-200 hover:-translate-y-1 hover:border-brand-teal/30 hover:bg-brand-midnight"
                >
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}>
                    <Icon size={20} strokeWidth={1.8} />
                  </span>
                  <h3 className="mt-7 text-base font-semibold leading-6 text-brand-white">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-brand-white/70">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-24 bg-brand-white py-20 text-brand-midnight sm:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-midnight">A clear process</p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">How It Works</h2>
              <p className="mt-4 text-sm leading-6 text-brand-midnight/70 sm:text-base">
                The scanner is available separately. This overview explains the analysis flow without starting a scan.
              </p>
            </div>

            <div className="relative mt-14 grid gap-8 md:grid-cols-3 md:gap-6">
              <div className="absolute left-[16%] right-[16%] top-8 hidden h-px bg-brand-midnight/15 md:block" aria-hidden="true" />
              {PROCESS_STEPS.map(({ number, icon: Icon, title, description }) => (
                <article key={number} className="relative flex flex-col items-center text-center">
                  <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border border-brand-midnight/15 bg-brand-white text-brand-midnight shadow-sm">
                    <Icon size={23} strokeWidth={1.8} />
                  </div>
                  <p className="mt-5 text-xs font-semibold tracking-[0.18em] text-brand-midnight">{number}</p>
                  <h3 className="mt-2 max-w-xs text-base font-semibold leading-6 text-brand-midnight">{title}</h3>
                  <p className="mt-3 max-w-xs text-sm leading-6 text-brand-midnight/70">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-brand-midnight py-20 sm:py-24">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-teal">Why it matters</p>
              <h2 className="mt-4 max-w-lg text-3xl font-semibold leading-tight tracking-tight text-brand-white sm:text-4xl">
                Make safer browsing feel straightforward.
              </h2>
              <p className="mt-5 max-w-lg text-sm leading-6 text-brand-white/70 sm:text-base">
                Phishing awareness is strongest when useful signals are clear, accessible, and easy to act on.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {BENEFITS.map((benefit, index) => (
                <div key={benefit} className="flex min-h-[92px] items-center gap-4 rounded-xl border border-brand-white/10 bg-brand-slate/70 px-5 py-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-teal/10 text-brand-midnight">
                    <Check size={17} />
                  </span>
                  <p className="text-sm font-medium leading-6 text-brand-white">{benefit}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-brand-white py-20 text-brand-midnight sm:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-midnight">A practical checklist</p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Three habits for safer browsing.</h2>
              <p className="mt-4 text-sm leading-6 text-brand-midnight/70 sm:text-base">
                Small checks can help you spot warning signs before sharing information.
              </p>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {WARNING_SIGNS.map(({ icon: Icon, title, description, accent }, index) => (
                <article key={title} className="rounded-2xl border border-brand-midnight/15 bg-brand-white p-6 transition-shadow hover:shadow-lg hover:shadow-brand-midnight/5">
                  <div className="flex items-center justify-between">
                    <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}>
                      <Icon size={20} strokeWidth={1.8} />
                    </span>
                    <span className="text-xs font-semibold tracking-[0.16em] text-brand-midnight/60">0{index + 1}</span>
                  </div>
                  <h3 className="mt-6 text-base font-semibold text-brand-midnight">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-brand-midnight/70">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-brand-white/10 bg-brand-slate py-16 sm:py-20">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 sm:px-8 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-teal">Start with awareness</p>
              <h2 className="mt-3 max-w-2xl text-2xl font-semibold tracking-tight text-brand-white sm:text-3xl">
                See what a closer look can reveal.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-brand-white/70">
                Sign in to use the separate Check URL page and start an analysis.
              </p>
            </div>
            <Link
              to="/scan"
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-brand-teal px-5 py-3 text-sm font-semibold text-brand-midnight transition-colors hover:bg-brand-teal/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-2 focus-visible:ring-offset-brand-slate"
            >
              Check URL
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
