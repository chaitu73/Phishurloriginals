import { useState } from 'react';
import { BookOpen, Shield, Link as LinkIcon, Lock, AlertTriangle, Eye, ChevronDown, QrCode } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

const TOPICS = [
  {
    id: 'what-is-phishing',
    icon: Shield,
    title: 'What is Phishing?',
    content: `Phishing is a type of cyberattack where criminals impersonate legitimate organizations to trick victims into revealing sensitive information such as usernames, passwords, credit card numbers, or other personal data.

Phishing attacks typically arrive via email, text message (smishing), phone calls (vishing), or malicious links shared on social media. The attacker creates a convincing replica of a trusted website or communication to lower the victim's defenses.

Common targets include banking institutions, cloud storage services, social media platforms, e-commerce sites, and government portals.`
  },
  {
    id: 'url-spoofing',
    icon: LinkIcon,
    title: 'URL & Domain Spoofing',
    content: `URL spoofing involves creating deceptive web addresses that appear legitimate at first glance. Techniques include:

• Typosquatting: Registering similar-sounding domains (e.g., "paypa1.com" vs "paypal.com")
• Subdomain abuse: "paypal.com.attacker.com" — the actual domain is "attacker.com"
• Homograph attacks: Using Unicode characters that look identical to standard letters
• URL shorteners: Hiding malicious destinations behind short URLs
• IP addresses: Using raw numerical addresses instead of recognizable domain names

Always check the complete URL in your browser's address bar before entering credentials.`
  },
  {
    id: 'https-misconceptions',
    icon: Lock,
    title: 'HTTPS Misconceptions',
    content: `One of the most dangerous misconceptions in cybersecurity is equating HTTPS with "safe."

HTTPS (the padlock icon) means the connection between your browser and the server is encrypted. It does NOT mean:
• The website is legitimate
• The organization behind it is trustworthy
• Your data won't be stolen

Attackers routinely obtain free SSL/TLS certificates (e.g., via Let's Encrypt) for malicious websites. Over 60% of phishing sites now display a padlock icon.

HTTPS is necessary but insufficient for safety. Always verify the domain name, not just the security icon.`
  },
  {
    id: 'suspicious-signals',
    icon: Eye,
    title: 'Recognizing Suspicious Links',
    content: `Before clicking any link, examine these warning indicators:

URL Red Flags:
• Excessive subdomains (login.secure.bank.account.verify.xyz)
• Random numbers or hyphens in domain names
• Mismatched sender email and embedded links
• Urgent or threatening language in the URL path
• @ symbol in the URL (everything before @ is ignored)
• Encoded characters (%20, %40) used to obscure content

Email Red Flags:
• Sender address doesn't match the organization's official domain
• Generic greetings ("Dear Customer") instead of your name
• Urgency claims ("Your account will be closed in 24 hours")
• Requests for credentials or payment information
• Suspicious attachments requesting macro enablement

When in doubt, navigate directly to the organization's website rather than clicking any link.`
  },
  {
    id: 'social-engineering',
    icon: AlertTriangle,
    title: 'Social Engineering Tactics',
    content: `Social engineering manipulates human psychology rather than exploiting technical vulnerabilities. Common manipulation tactics:

Authority: Impersonating executives, IT departments, government agencies, or financial institutions to create compliance.

Urgency: "Your account will be suspended in 2 hours" — pressure tactics that short-circuit rational decision-making.

Scarcity: "You've been selected for a limited-time security verification" — false exclusivity to prompt immediate action.

Fear: Account closure threats, legal action warnings, or security breach notifications designed to cause panic.

Reciprocity: Offering something of value (gift cards, account upgrades) in exchange for credential verification.

Recognition of these manipulation patterns is the primary defense against social engineering attacks.`
  },
  {
    id: 'qr-phishing',
    icon: QrCode,
    title: 'QR Code Phishing (Quishing)',
    content: `QR code phishing (quishing) is an emerging attack vector where attackers replace legitimate QR codes in physical locations or digital documents with malicious ones.

Because QR codes are not human-readable, users cannot visually verify the destination URL before scanning. Attackers exploit this to redirect victims to credential-harvesting pages.

Common quishing scenarios:
• Fake parking meters and payment terminals
• Malicious restaurant menus replacing legitimate ones
• Phishing emails containing QR codes instead of clickable links (to bypass email filters)
• Fake package delivery notifications

Always use a QR scanner that previews the URL before navigating, and verify the domain matches expectations.`
  },
  {
    id: 'safe-practices',
    icon: Shield,
    title: 'Safe Browsing Practices',
    content: `Defensive habits that significantly reduce phishing risk:

Credential Security:
• Use a password manager — never reuse passwords across sites
• Enable multi-factor authentication (MFA/2FA) on all important accounts
• Never enter credentials on sites you navigated to from an email link

URL Verification:
• Type important URLs directly rather than following links
• Check the complete domain, not just the beginning or keyword presence
• Use bookmark-based navigation for banking and financial sites

Link Safety:
• Hover over links before clicking to preview the destination
• Use URL scanners (like phishurloriginals) to analyze suspicious links
• Be skeptical of shortened URLs from unknown senders

Awareness:
• Keep browser and operating system updated
• Report phishing attempts to your organization's security team
• Verify unexpected requests through an independent communication channel`
  },
];

export default function EducationPage() {
  const [activeTopic, setActiveTopic] = useState<string | null>(null);

  return (
    <div className="min-h-screen flex flex-col bg-dark-900">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-10">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/5 border border-black/10 text-[#171C1C] text-xs font-medium mb-4">
            <BookOpen size={12} />
            Security Awareness Guide
          </div>
          <h1 className="text-3xl font-bold text-slate-100 mb-3">
            Phishing Security Education
          </h1>
          <p className="text-slate-400 max-w-xl mx-auto text-sm leading-relaxed">
            Understanding phishing tactics is your first line of defense. This guide covers essential concepts every internet user should know.
          </p>
        </div>

        {/* Warning banner */}
        <div className="notice-text glass-card p-4 mb-8 border-black/20 bg-black/5">
          <div className="flex items-start gap-3">
            <AlertTriangle size={15} className="text-slate-900 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-slate-900/80">
              <strong>Educational Notice:</strong> This guide contains descriptions of phishing techniques for awareness purposes. Do not attempt to use these methods to deceive others. All example URLs shown are synthetic and do not represent real phishing sites.
            </p>
          </div>
        </div>

        {/* Topics */}
        <div className="space-y-3">
          {TOPICS.map(({ id, icon: Icon, title, content }) => (
            <div key={id} className="glass-card overflow-hidden">
              <button
                onClick={() => setActiveTopic(activeTopic === id ? null : id)}
                className="w-full flex items-center gap-4 p-5 hover:bg-white/3 transition-colors text-left"
              >
                <div className="w-9 h-9 rounded-xl bg-cyan-500/10 flex items-center justify-center flex-shrink-0">
                  <Icon size={18} className="text-cyan-400" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-slate-100">{title}</p>
                </div>
                <ChevronDown
                  size={16}
                  className={`text-slate-500 transition-transform duration-200 flex-shrink-0 ${activeTopic === id ? 'rotate-180' : ''}`}
                />
              </button>
              {activeTopic === id && (
                <div className="px-5 pb-5 border-t border-white/8 animate-fadeIn">
                  <div className="pt-4 prose prose-sm prose-invert max-w-none">
                    {content.split('\n\n').map((para, i) => (
                      <p key={i} className="text-slate-300 text-sm leading-7 mb-3 whitespace-pre-line">{para}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Interactive Example */}
        <div className="glass-card p-6 mt-8 bg-gradient-to-br from-red-500/5 to-black/5 border-rose-500/15">
          <h2 className="font-bold text-slate-100 mb-4">⚠ Spot the Fake: URL Analysis Practice</h2>
          <p className="text-slate-400 text-sm mb-4">
            Study the differences between a legitimate URL and a phishing URL below. Note the subtle manipulation in the synthetic phishing example.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
              <p className="text-xs text-emerald-400 font-semibold mb-2">✓ LEGITIMATE URL</p>
              <p className="font-mono text-sm text-slate-200 break-all">https://www.bankofamerica.com/account/login</p>
              <ul className="text-xs text-slate-400 mt-3 space-y-1">
                <li>✓ HTTPS protocol</li>
                <li>✓ Real domain: bankofamerica.com</li>
                <li>✓ Logical path structure</li>
                <li>✓ No excessive subdomains</li>
              </ul>
            </div>
            <div className="notice-text p-4 rounded-xl bg-rose-500/5 border border-rose-500/20">
              <p className="text-xs text-rose-400 font-semibold mb-2">✗ SYNTHETIC PHISHING EXAMPLE</p>
              <p className="font-mono text-sm text-slate-200 break-all">
                http://bankofamerica.<span className="text-rose-400 underline">secure-login-verify</span>.xyz/account?token=a7f2
              </p>
              <ul className="text-xs text-slate-400 mt-3 space-y-1">
                <li>✗ HTTP, not HTTPS</li>
                <li>✗ Actual domain: secure-login-verify.xyz</li>
                <li>✗ "bankofamerica" is just a subdomain</li>
                <li>✗ Suspicious token parameter</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Privacy Notice */}
        <div className="notice-text glass-card p-5 mt-6 border-slate-700/30">
          <h3 className="font-semibold text-slate-300 text-sm mb-2">Privacy Notice</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            URLs submitted for scanning are stored in your scan history if you are logged in. Avoid submitting URLs containing personal tokens, authentication parameters, or confidential information. You may delete your scan history at any time from your account settings. We do not sell or share submitted URL data with third parties.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
