import { ArrowLeft, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/Logo";

const LAST_UPDATED = "3 June 2026";

const Section = ({ n, title, children }: { n: number; title: string; children: React.ReactNode }) => (
  <section className="mt-6">
    <h2 className="text-lg md:text-xl font-bold text-slate-900">
      {n}. {title}
    </h2>
    <div className="mt-2 text-[15px] leading-relaxed text-slate-700 space-y-2">{children}</div>
  </section>
);

const MarketingPolicy = () => {
  const handleBack = () => {
    if (window.history.length > 1) window.close();
    if (!window.closed) window.location.href = "/register";
  };

  return (
    <div className="min-h-screen bg-[#050a08] text-white print:bg-white">
      <header className="sticky top-0 z-10 bg-[#050a08]/90 backdrop-blur border-b border-brand/30 print:hidden">
        <div className="container max-w-4xl flex items-center justify-between py-3">
          <Logo />
          <div className="flex items-center gap-2">
            <Button
              onClick={handleBack}
              className="h-10 rounded-full bg-brand text-black hover:bg-brand-glow font-semibold"
            >
              <ArrowLeft className="w-4 h-4 mr-1" /> Return to Registration
            </Button>
            <Button
              onClick={() => window.print()}
              variant="outline"
              className="h-10 rounded-full border-brand/50 text-white hover:bg-brand/10"
            >
              <Printer className="w-4 h-4 mr-1" /> Print
            </Button>
          </div>
        </div>
      </header>

      <main className="container max-w-4xl py-8 md:py-12">
        <div className="rounded-3xl bg-white text-slate-900 p-6 md:p-10 shadow-2xl print:shadow-none print:rounded-none">
          <h1 className="text-2xl md:text-4xl font-extrabold text-slate-900">Marketing Communication Policy</h1>
          <p className="text-sm text-slate-500 mt-2">Last updated: {LAST_UPDATED}</p>
          <p className="mt-4 text-[15px] text-slate-700 leading-relaxed">
            This policy explains how Grab Hub Puchong communicates with you for updates, reminders and promotional content.
          </p>

          <Section n={1} title="Purpose">
            <p>We send communications to provide:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Registration status updates</li>
              <li>Reactivation status updates</li>
              <li>PSV schedules</li>
              <li>Appointment reminders</li>
              <li>Service announcements</li>
              <li>Promotional campaigns</li>
            </ul>
          </Section>
          <Section n={2} title="Communication Channels">
            <ul className="list-disc pl-6 space-y-1">
              <li>WhatsApp</li>
              <li>SMS</li>
              <li>Email</li>
              <li>Phone Calls</li>
            </ul>
          </Section>
          <Section n={3} title="Opt-Out Rights">
            <p>You may withdraw your marketing consent at any time by contacting Grab Hub Puchong. Operational and registration-related messages will continue to be sent.</p>
          </Section>
          <Section n={4} title="No Third-Party Selling">
            <p>Your personal information will not be sold to third parties for marketing purposes.</p>
          </Section>
          <Section n={5} title="Security">
            <p>Your marketing preferences are stored securely and managed according to our system security policies, including Role-Based Access Control and Row Level Security.</p>
          </Section>

          <p className="mt-8 text-sm text-slate-500">
            By ticking the marketing consent checkbox on the registration form, you agree to receive communications described above.
          </p>
        </div>
      </main>
    </div>
  );
};

export default MarketingPolicy;
