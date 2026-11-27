import { Link } from 'react-router-dom';
import { Shield, ArrowLeft } from 'lucide-react';
import { Navbar } from '@/components/Navbar';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-dark-900">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-6">
        <div className="text-center">
          <div className="text-8xl font-black text-slate-800 mb-4 font-mono">404</div>
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center mx-auto mb-6">
            <Shield size={30} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-100 mb-2">Page Not Found</h1>
          <p className="text-slate-400 text-sm mb-8 max-w-sm">
            The page you're looking for doesn't exist or has been moved.
          </p>
          <div className="flex gap-3 justify-center">
            <Link to="/" className="btn-secondary">
              <ArrowLeft size={15} />
              Back to Home
            </Link>
            <Link to="/scan" className="btn-primary">
              Scan a URL
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
