import { Shield, Github, Twitter, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer({ variant = 'warm' }: { variant?: 'default' | 'warm' }) {
  const warm = variant === 'warm';
  return (
    <footer className={`mt-auto border-t ${warm ? 'border-[#171C1C] bg-[#E4EBD2]' : 'border-white/8 bg-dark-900'}`}>
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2.5 mb-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${warm ? 'bg-[#171C1C] text-[#E4EBD2]' : 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white'}`}>
                <Shield size={16} />
              </div>
              <span className={`font-bold ${warm ? 'text-[#171C1C]' : 'text-slate-100'}`}>phishurloriginals</span>
            </div>
            <p className={`notice-text text-sm leading-relaxed max-w-sm ${warm ? 'text-[#171C1C]' : 'text-slate-400'}`}>
              Phishing detection platform for risk-based URL and website analysis.
              Results are informational only and should not be used as the sole basis for security decisions.
            </p>
            <p className={`text-xs mt-3 font-mono ${warm ? 'text-[#171C1C]' : 'text-slate-500'}`}>
              "Don't Trust the Link. Verify It."
            </p>
          </div>

          {/* Platform Links */}
          <div>
            <p className={`font-semibold text-sm mb-3 ${warm ? 'text-[#171C1C]' : 'text-slate-300'}`}>Platform</p>
            <div className="space-y-2">
              {[
                { label: 'Scan a URL', href: '/scan' },
                { label: 'Dashboard', href: '/dashboard' },
                { label: 'Scan History', href: '/history' },
                { label: 'Compare URLs', href: '/compare' },
                { label: 'Security Guide', href: '/education' },
              ].map(({ label, href }) => (
                <Link key={href} to={href} className={`block text-sm transition-colors duration-200 ${warm ? 'text-[#171C1C] hover:text-[#171C1C]' : 'text-slate-400 hover:text-cyan-400'}`}>
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Legal */}
          <div>
            <p className={`font-semibold text-sm mb-3 ${warm ? 'text-[#171C1C]' : 'text-slate-300'}`}>Legal & Info</p>
            <div className={`notice-text space-y-2 text-sm ${warm ? 'text-[#171C1C]' : 'text-slate-400'}`}>
              <p>For educational and security research purposes.</p>
              <p className="text-xs leading-relaxed">
                This tool provides an automated risk assessment. It is not a substitute for professional cybersecurity advice.
              </p>
            </div>
          </div>
        </div>

        <div className={`mt-8 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-3 ${warm ? 'border-[#171C1C]' : 'border-white/8'}`}>
          <p className={`notice-text text-xs ${warm ? 'text-[#171C1C]' : 'text-slate-500'}`}>
            © 2026 phishurloriginals.
          </p>
          <p className={`text-xs ${warm ? 'text-[#171C1C]' : 'text-slate-500'}`}>
            ⚠ Automated Detection · Risk-Based Assessment · Not 100% Guaranteed
          </p>
        </div>
      </div>
    </footer>
  );
}
