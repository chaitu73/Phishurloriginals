import { useState } from 'react';
import { ArrowUpRight, Menu, ShieldCheck, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const sectionLinks = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '#about' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Contact', href: '/contact' },
];

function BrandLockup() {
  return (
    <Link to="/" className="group inline-flex items-center gap-3" aria-label="PhishURLOriginals home">
      <span className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-brand-teal/30 bg-brand-teal/10 text-brand-teal transition-colors group-hover:bg-brand-teal/15">
        <ShieldCheck size={21} strokeWidth={1.8} />
        <span className="absolute bottom-[9px] right-[8px] h-1.5 w-1.5 rounded-full bg-brand-white" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-sm font-semibold tracking-tight text-brand-white sm:text-base">PhishURLOriginals</span>
        <span className="mt-1 text-[9px] font-medium uppercase tracking-[0.18em] text-brand-white/70">Smart web protection</span>
      </span>
    </Link>
  );
}

export function LandingNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-brand-white/10 bg-brand-midnight/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <BrandLockup />

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
          {sectionLinks.map(({ label, href }) =>
            href.startsWith('#') ? (
              <a
                key={label}
                href={href}
                className="text-[13px] font-medium text-brand-white/70 transition-colors hover:text-brand-white"
              >
                {label}
              </a>
            ) : (
              <Link
                key={label}
                to={href}
                className="text-[13px] font-medium text-brand-white/70 transition-colors hover:text-brand-white"
              >
                {label}
              </Link>
            )
          )}
        </nav>

        <div className="hidden items-center gap-5 lg:flex">
          <Link
            to="/login"
            className="text-[13px] font-medium text-brand-white/85 transition-colors hover:text-brand-teal"
          >
            Login
          </Link>
          <Link
            to="/scan"
            className="inline-flex items-center gap-2 rounded-lg bg-brand-teal px-4 py-2.5 text-[13px] font-semibold text-brand-midnight transition-colors hover:bg-brand-teal/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-2 focus-visible:ring-offset-brand-midnight"
          >
            Check URL
            <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="flex items-center gap-3 lg:hidden">
          <Link
            to="/login"
            className="text-xs font-medium text-brand-white transition-colors hover:text-brand-teal"
          >
            Login
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-brand-white/10 text-brand-white transition-colors hover:bg-brand-white/5"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="landing-mobile-navigation"
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="landing-mobile-navigation"
          className="border-t border-brand-white/10 bg-brand-midnight px-5 py-4 lg:hidden"
          aria-label="Mobile navigation"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {sectionLinks.map(({ label, href }) =>
              href.startsWith('#') ? (
                <a
                  key={label}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-brand-white/70 transition-colors hover:bg-brand-white/5 hover:text-brand-white"
                >
                  {label}
                </a>
              ) : (
                <Link
                  key={label}
                  to={href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-brand-white/70 transition-colors hover:bg-brand-white/5 hover:text-brand-white"
                >
                  {label}
                </Link>
              )
            )}
            <Link
              to="/scan"
              onClick={() => setMenuOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-brand-teal px-4 py-3 text-sm font-semibold text-brand-midnight"
            >
              Check URL
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}

export function LandingFooter() {
  return (
    <footer className="border-t border-brand-white/10 bg-brand-midnight">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_0.9fr_1.1fr] lg:gap-12">
          <div>
            <BrandLockup />
            <p className="mt-5 max-w-sm text-sm leading-6 text-brand-white/70">
              Detect the Fake. Protect the Real. A final-year engineering project exploring practical,
              machine-learning-based phishing URL and website detection.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-white">Project</h2>
            <div className="mt-4 flex flex-col gap-3">
              <a href="#about" className="text-sm text-brand-white/70 transition-colors hover:text-brand-teal">About Us</a>
              <a href="#features" className="text-sm text-brand-white/70 transition-colors hover:text-brand-teal">Features</a>
              <a href="#how-it-works" className="text-sm text-brand-white/70 transition-colors hover:text-brand-teal">How It Works</a>
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-white">Explore</h2>
            <div className="mt-4 flex flex-col gap-3">
              <Link to="/scan" className="text-sm text-brand-white/70 transition-colors hover:text-brand-teal">Check URL</Link>
              <Link to="/education" className="text-sm text-brand-white/70 transition-colors hover:text-brand-teal">Security Guide</Link>
              <Link to="/login" className="text-sm text-brand-white/70 transition-colors hover:text-brand-teal">Login</Link>
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-white">Contact</h2>
            <p className="mt-4 text-sm leading-6 text-brand-white/70">
              Please write to us at{' '}
              <a href="mailto:phishurloriginals@gmail.com" className="transition-colors hover:text-brand-teal">
                phishurloriginals@gmail.com
              </a>.
            </p>
            <p className="mt-3 text-xs leading-5 text-brand-white/55">
              Built as an academic project focused on safer browsing and phishing awareness.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-brand-white/10 pt-6 text-xs text-brand-white/70 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} PhishURLOriginals. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
