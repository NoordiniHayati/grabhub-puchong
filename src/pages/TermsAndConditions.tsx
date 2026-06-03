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

const TermsAndConditions = () => {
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
          <h1 className="text-2xl md:text-4xl font-extrabold text-slate-900">Terms &amp; Conditions and Privacy Notice</h1>
          <p className="text-sm text-slate-500 mt-2">Last updated: {LAST_UPDATED}</p>
          <p className="mt-4 text-[15px] text-slate-700 leading-relaxed">
            These terms govern your registration with Grab Hub Puchong. Please read carefully before continuing your application.
          </p>

          <Section n={1} title="Registration Information Accuracy">
            <p>You agree to provide accurate, current, and truthful information during registration. You are responsible for keeping your information up to date.</p>
          </Section>
          <Section n={2} title="Eligibility Requirements">
            <p>You must satisfy GrabCar or GrabFood eligibility requirements, including age, license type, vehicle suitability and any other criteria defined by Grab.</p>
          </Section>
          <Section n={3} title="Data Collection">
            <p>We collect the following information during registration:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Full Name</li>
              <li>IC Number</li>
              <li>Phone Number</li>
              <li>Email Address</li>
              <li>Home State / Address</li>
              <li>Vehicle Information</li>
              <li>License Information</li>
              <li>PSV Information</li>
            </ul>
          </Section>
          <Section n={4} title="Data Usage">
            <p>Your data is used for:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Registration processing</li>
              <li>Reactivation processing</li>
              <li>Customer support</li>
              <li>Operational management</li>
            </ul>
          </Section>
          <Section n={5} title="Data Protection">
            <p>Personal data is safeguarded using:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Secure Authentication</li>
              <li>Role-Based Access Control (RBAC)</li>
              <li>Audit Logging</li>
              <li>Row Level Security (RLS)</li>
              <li>Encrypted Communication</li>
            </ul>
          </Section>
          <Section n={6} title="User Responsibility">
            <p>You are responsible for ensuring that all information you submit remains accurate. Notify us promptly of any changes.</p>
          </Section>
          <Section n={7} title="Fraud Prevention">
            <p>False or misleading information may lead to rejection of your application, suspension, or removal from the platform.</p>
          </Section>
          <Section n={8} title="System Availability">
            <p>System maintenance may occasionally affect availability. We strive to minimise disruption but cannot guarantee uninterrupted access.</p>
          </Section>

          <p className="mt-8 text-sm text-slate-500">
            By ticking the agreement checkbox on the registration form, you acknowledge that you have read and accepted these terms.
          </p>
        </div>
      </main>
    </div>
  );
};

export default TermsAndConditions;
