import { LandingFooter, LandingNavbar } from '@/components/LandingChrome';
import { ContactSection } from '@/components/ContactSection';

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-brand-white">
      <LandingNavbar />
      <main>
        <ContactSection />
      </main>
      <LandingFooter />
    </div>
  );
}
