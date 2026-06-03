import { ArrowLeft, Printer, Shield, Lock, Eye, UserCheck, Server, FileWarning, Bell, FileText, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/Logo";

const LAST_UPDATED = "3 June 2026";

const SecurityBadge = ({ icon: Icon, label }: { icon: typeof Shield; label: string }) => (
  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand/10 text-brand text-xs font-semibold border border-brand/30">
    <Icon className="w-3.5 h-3.5" />
    {label}
  </span>
);

const Section = ({ n, title, children }: { n: number; title: string; children: React.ReactNode }) => (
  <section className="mt-8">
    <div className="flex items-center gap-3 mb-3">
      <span className="w-8 h-8 rounded-full bg-brand/15 text-brand flex items-center justify-center text-sm font-bold shrink-0">
        {n}
      </span>
      <h2 className="text-lg md:text-xl font-bold text-slate-900">{title}</h2>
    </div>
    <div className="ml-11 text-[15px] leading-relaxed text-slate-700 space-y-2">{children}</div>
  </section>
);

const HighlightBox = ({ children }: { children: React.ReactNode }) => (
  <div className="rounded-xl bg-brand/8 border-l-4 border-brand p-4 my-4">
    <p className="text-[15px] text-slate-800 leading-relaxed">{children}</p>
  </div>
);

const PrivacyPolicy = () => {
  const referrer = document.referrer;
  const fromRegistration = referrer.includes("/register") || window.location.search.includes("from=register");

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
      return;
    }
    window.location.href = "/";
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
              <ArrowLeft className="w-4 h-4 mr-1" />
              {fromRegistration ? "Back to Registration" : "Back"}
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
          {/* Title */}
          <div className="text-center md:text-left">
            <h1 className="text-2xl md:text-4xl font-extrabold text-slate-900">Privacy Policy</h1>
            <p className="text-sm text-slate-500 mt-2">Last updated: {LAST_UPDATED}</p>
            <p className="mt-4 text-[15px] text-slate-700 leading-relaxed max-w-2xl">
              How Grab Hub Puchong collects, uses, protects, and manages your personal information.
            </p>
          </div>

          {/* Security badges */}
          <div className="mt-6 flex flex-wrap gap-2">
            <SecurityBadge icon={Shield} label="RBAC Protected" />
            <SecurityBadge icon={Lock} label="RLS Enabled" />
            <SecurityBadge icon={Server} label="Audit Logged" />
            <SecurityBadge icon={Eye} label="Secure Data Handling" />
          </div>

          {/* Transparency note */}
          <HighlightBox>
            This page is for transparency and customer data protection awareness. We are committed to keeping your personal information safe and handling it responsibly.
          </HighlightBox>

          {/* 1. Introduction */}
          <Section n={1} title="Introduction">
            <p>
              Grab Hub Puchong respects user privacy and is committed to protecting personal data submitted through this website. This Privacy Policy explains how personal information is collected, used, stored, protected, and managed when users register for GrabCar, GrabFood, reactivation, PSV guidance, or related support services.
            </p>
          </Section>

          {/* 2. Information We Collect */}
          <Section n={2} title="Information We Collect">
            <p>We may collect the following information during registration and account management:</p>
            <ul className="list-disc pl-6 space-y-1 mt-2">
              <li>Full name</li>
              <li>IC number</li>
              <li>Phone number</li>
              <li>Email address</li>
              <li>State and operating location</li>
              <li>GrabCar or GrabFood service selection</li>
              <li>Account status such as new registration or reactivation</li>
              <li>License information</li>
              <li>PSV information</li>
              <li>Vehicle information</li>
              <li>Registration date and application status</li>
              <li>Communication and follow-up records</li>
            </ul>
          </Section>

          {/* 3. Purpose of Data Collection */}
          <Section n={3} title="Purpose of Data Collection">
            <p>Personal data is collected for the following purposes:</p>
            <ul className="list-disc pl-6 space-y-1 mt-2">
              <li>Processing customer registration</li>
              <li>Supporting account reactivation</li>
              <li>Eligibility checking</li>
              <li>PSV scheduling</li>
              <li>Customer follow-up</li>
              <li>Administrative record management</li>
              <li>Duplicate registration detection</li>
              <li>Security monitoring</li>
              <li>Audit and accountability purposes</li>
            </ul>
          </Section>

          {/* 4. How We Protect Your Data */}
          <Section n={4} title="How We Protect Your Data">
            <p>The system applies cybersecurity controls including:</p>
            <ul className="list-disc pl-6 space-y-1 mt-2">
              <li>Supabase Authentication</li>
              <li>Role-Based Access Control (RBAC)</li>
              <li>Row Level Security (RLS)</li>
              <li>Input validation</li>
              <li>Duplicate detection</li>
              <li>Audit logging</li>
              <li>Secure session handling</li>
              <li>Restricted staff access</li>
              <li>Protected administrative dashboards</li>
            </ul>
          </Section>

          {/* 5. Access Control */}
          <Section n={5} title="Access Control">
            <p>
              Only authorized staff such as Admin, IT Technician, Boss, and Super Admin may access system data according to their role permissions. Customers cannot access staff dashboards or internal records.
            </p>
          </Section>

          {/* 6. Data Sharing */}
          <Section n={6} title="Data Sharing">
            <p>
              Grab Hub Puchong does not sell customer personal data. Information may only be used internally for registration, reactivation, support, operational management, and communication related to the customer’s application.
            </p>
          </Section>

          {/* 7. Marketing Communication */}
          <Section n={7} title="Marketing Communication">
            <p>
              If users agree to marketing consent, Grab Hub Puchong may contact them through WhatsApp, SMS, phone call, or email for updates, reminders, service announcements, and promotional information. Users may withdraw consent at any time.
            </p>
          </Section>

          {/* 8. Data Accuracy */}
          <Section n={8} title="Data Accuracy">
            <p>
              Users are responsible for providing accurate information. False or incorrect information may delay processing or cause application rejection.
            </p>
          </Section>

          {/* 9. Data Retention */}
          <Section n={9} title="Data Retention">
            <p>
              Customer data may be retained for operational, audit, security, and administrative purposes unless deletion is required or approved according to business and legal requirements.
            </p>
          </Section>

          {/* 10. User Rights */}
          <Section n={10} title="User Rights">
            <p>
              Users may request correction of inaccurate personal information by contacting Grab Hub Puchong. Users may also request clarification on how their data is used.
            </p>
          </Section>

          {/* 11. Security Disclaimer */}
          <Section n={11} title="Security Disclaimer">
            <p>
              While reasonable cybersecurity controls are implemented, no online system can be guaranteed 100% risk-free. Grab Hub Puchong continuously improves security practices to reduce unauthorized access, misuse, data leakage, and operational risks.
            </p>
          </Section>

          {/* 12. Contact */}
          <Section n={12} title="Contact">
            <p>
              For privacy-related questions, users may contact Grab Hub Puchong through the{" "}
              <a href="/contact" className="text-brand underline underline-offset-2 font-semibold hover:text-brand-dark">
                official contact page
              </a>
              .
            </p>
          </Section>

          {/* Closing note */}
          <div className="mt-10 pt-6 border-t border-slate-200 text-center">
            <p className="text-sm text-slate-500">
              By using Grab Hub Puchong services, you acknowledge that you have read and understood this Privacy Policy.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3 print:hidden">
              {fromRegistration && (
                <Button
                  onClick={() => window.close()}
                  className="h-11 rounded-full bg-brand text-black hover:bg-brand-glow font-semibold px-6"
                >
                  <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Registration
                </Button>
              )}
              <Button
                asChild
                variant="outline"
                className="h-11 rounded-full border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold px-6"
              >
                <a href="/">
                  <Home className="w-4 h-4 mr-1.5" /> Back to Home
                </a>
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PrivacyPolicy;
