import { Link } from "react-router-dom";
import { useState } from "react";
import {
  ArrowRight, Car, Bike, RefreshCw, ClipboardCheck, ShieldCheck, FileSearch,
  UserCheck, Send, Eye, MessageSquare, ChevronDown, Sparkles, Activity,
  CalendarClock, Inbox, LineChart, MapPin, FileCheck2, Phone, Briefcase,
  CheckCircle2, ScrollText, KeyRound, Mail, IdCard, BadgeCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useHomepageContent } from "@/hooks/useHomepageContent";
import { HomepageEditPanel } from "@/components/site/HomepageEditPanel";
import { useHomepageEdit } from "@/context/HomepageEditContext";

/* =========================================================
   Grab Hub Puchong — v2 Operations & Onboarding Center
   ========================================================= */

const journey = [
  { n: "01", title: "Select your service",          desc: "Choose GrabCar or GrabFood, new or reactivation." },
  { n: "02", title: "Complete eligibility screening", desc: "Quick checks for license, IC, and record." },
  { n: "03", title: "Submit accurate details",       desc: "Fill personal, vehicle, and contact information." },
  { n: "04", title: "Wait for staff verification",   desc: "Our hub team reviews and prepares your case." },
  { n: "05", title: "Continue with follow-up support", desc: "Get updates through WhatsApp and phone." },
];

const paths = [
  {
    icon: Car,
    tag: "GrabCar · New",
    title: "GrabCar New Driver Support",
    desc: "End-to-end guidance for first-time GrabCar driver applicants — from eligibility to Bolt submission.",
    eligibility: "Full License (D), Blue IC, clean record.",
  },
  {
    icon: RefreshCw,
    tag: "GrabCar · Reactivation",
    title: "GrabCar Reactivation Support",
    desc: "Bring back suspended or inactive GrabCar accounts with structured document and case preparation.",
    eligibility: "Previously registered with Grab as a driver.",
  },
  {
    icon: Bike,
    tag: "GrabFood · New",
    title: "GrabFood Rider Registration Support",
    desc: "Sign up as a GrabFood rider in Klang Valley with staff-assisted intake and document prep.",
    eligibility: "B2 / B Full / P license, valid motorcycle.",
  },
];

const ops = [
  { icon: Inbox, title: "Structured applicant intake",   desc: "Every applicant enters the same operational pipeline." },
  { icon: FileCheck2, title: "Clear document preparation", desc: "Checklists ensure no missing paperwork at submission." },
  { icon: Eye, title: "Staff follow-up visibility",      desc: "Every case has an owner, status, and next action." },
  { icon: BadgeCheck, title: "PSV & insurance workflow", desc: "Class scheduling and insurance tracking baked in." },
];

const checklist = [
  { icon: IdCard,   label: "Full name as shown on IC" },
  { icon: KeyRound, label: "12-digit IC number" },
  { icon: Phone,    label: "Active Malaysian phone number" },
  { icon: Mail,     label: "Gmail address" },
  { icon: ScrollText, label: "Driving license details" },
  { icon: Car,      label: "Vehicle or motorcycle information, if required" },
];

const faqs = [
  { q: "Can I apply for GrabCar and GrabFood here?", a: "Yes. Grab Hub Puchong supports both GrabCar driver registration and GrabFood rider registration. You will choose the path in the first step of the application form." },
  { q: "What happens after I submit my details?", a: "Your application enters our operations queue. A staff member reviews your case, prepares your documents, and reaches out to continue the onboarding process." },
  { q: "Will staff contact me through WhatsApp?", a: "Yes. Our team primarily uses WhatsApp and phone calls during business hours to follow up on documents, PSV class scheduling, and submission updates." },
  { q: "Can GrabFood reactivation be done here?", a: "No. We currently support GrabCar reactivation only. GrabFood rider registration here is for new riders." },
  { q: "Is the staff portal for public users?", a: "No. The staff portal is restricted to authorized Grab Hub Puchong team members only. Public applicants should use the application flow." },
];

const Home = () => {
  const { content, setContent } = useHomepageContent();
  const { editing, close } = useHomepageEdit();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      <HomepageEditPanel
        open={editing}
        onOpenChange={(v) => { if (!v) close(); }}
        initial={content}
        onSaved={(next) => setContent(next)}
      />

      {/* ============== 1. HERO ============== */}
      <section className="relative overflow-hidden gradient-hero border-b border-border/60">
        <div className="absolute inset-0 pointer-events-none opacity-[0.05] [background-image:linear-gradient(hsl(var(--foreground))_1px,transparent_1px),linear-gradient(90deg,hsl(var(--foreground))_1px,transparent_1px)] [background-size:56px_56px]" />
        <div className="absolute -top-32 -left-32 w-[480px] h-[480px] rounded-full bg-brand/15 blur-[140px]" />
        <div className="absolute bottom-0 right-0 w-[420px] h-[420px] rounded-full bg-brand-glow/10 blur-[120px]" />

        <div className="container relative py-20 lg:py-28 grid lg:grid-cols-[1.05fr_1fr] gap-14 items-center">
          {/* LEFT */}
          <div className="animate-slide-up">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-brand text-brand text-[11px] font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Official-style onboarding support center
            </div>
            <h1 className="mt-6 text-4xl md:text-5xl lg:text-6xl font-display font-bold leading-[1.05] tracking-tight text-foreground">
              From application to activation — <span className="text-gradient-brand">manage your Grab journey with clarity.</span>
            </h1>
            <p className="mt-5 text-lg text-muted-foreground max-w-xl leading-relaxed">
              Grab Hub Puchong helps applicants prepare, submit, and track GrabCar and GrabFood registration support through a structured digital process.
            </p>

            <ul className="mt-7 grid sm:grid-cols-2 gap-2.5 max-w-lg">
              {[
                "Guided registration flow",
                "Eligibility checks before submission",
                "Walk-in and online applicant support",
                "Staff-assisted follow-up process",
              ].map((b) => (
                <li key={b} className="flex items-center gap-2.5 text-sm text-foreground/85">
                  <span className="w-5 h-5 rounded-md gradient-brand flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-3 h-3 text-brand-foreground" />
                  </span>
                  {b}
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-3 mt-9">
              <Button asChild size="lg" className="gradient-brand shadow-brand hover:opacity-95 h-12 px-6 font-semibold">
                <Link to="/register">Begin Application <ArrowRight className="ml-1.5 w-4 h-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 px-6 border-border/70 bg-background/40 backdrop-blur">
                <Link to="/guide">View Applicant Guide</Link>
              </Button>
              <Link to="/staff-login" className="text-sm text-muted-foreground hover:text-brand transition-colors ml-1">
                Staff access →
              </Link>
            </div>
          </div>

          {/* RIGHT — fake dashboard preview */}
          <div className="relative animate-fade-in">
            <div className="absolute -inset-4 bg-brand/10 rounded-[2.5rem] blur-2xl" />
            <Card className="relative glass-strong border-border/40 p-5 shadow-elev rounded-3xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-destructive/70" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400/70" />
                  <div className="w-2.5 h-2.5 rounded-full bg-brand/70" />
                </div>
                <div className="text-[11px] font-mono text-muted-foreground">hub.grabhubpuchong.my</div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Application progress */}
                <div className="col-span-2 glass p-4 rounded-2xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Application progress</div>
                      <div className="text-2xl font-display font-bold text-foreground mt-0.5">Step 4 of 6</div>
                    </div>
                    <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center shadow-brand">
                      <Activity className="w-5 h-5 text-brand-foreground" />
                    </div>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-foreground/5 overflow-hidden">
                    <div className="h-full gradient-brand-glow" style={{ width: "66%" }} />
                  </div>
                  <div className="flex justify-between text-[10px] text-muted-foreground mt-2">
                    <span>Submitted</span><span>Reviewing</span><span className="text-brand font-semibold">Verification</span><span>Activation</span>
                  </div>
                </div>

                <div className="glass p-3 rounded-2xl">
                  <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider text-muted-foreground">
                    <ShieldCheck className="w-3 h-3" /> PSV Status
                  </div>
                  <div className="mt-1.5 text-lg font-display font-bold text-foreground">Scheduled</div>
                  <div className="text-[11px] text-brand">Class on 12 Jun · 09:00</div>
                </div>

                <div className="glass p-3 rounded-2xl">
                  <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider text-muted-foreground">
                    <CalendarClock className="w-3 h-3" /> Follow-Up Queue
                  </div>
                  <div className="mt-1.5 text-lg font-display font-bold text-foreground">12 due</div>
                  <div className="text-[11px] text-muted-foreground">3 overdue · 9 today</div>
                </div>

                <div className="glass p-3 rounded-2xl flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-brand/15 text-brand flex items-center justify-center"><Car className="w-4 h-4" /></div>
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">GrabCar</div>
                    <div className="text-sm font-semibold text-foreground">38 active</div>
                  </div>
                </div>
                <div className="glass p-3 rounded-2xl flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-brand-glow/15 text-brand-glow flex items-center justify-center"><Bike className="w-4 h-4" /></div>
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">GrabFood</div>
                    <div className="text-sm font-semibold text-foreground">21 active</div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* ============== 2. APPLICANT PATHWAY ============== */}
      <section className="container py-20 lg:py-28">
        <div className="max-w-2xl">
          <div className="text-[11px] font-semibold text-brand uppercase tracking-wider">Applicant pathway</div>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mt-2 leading-tight">
            Your application journey, simplified
          </h2>
          <p className="text-muted-foreground mt-3">
            Five clear stages so you always know what comes next.
          </p>
        </div>

        {/* Desktop horizontal timeline */}
        <div className="hidden lg:block mt-12">
          <div className="relative">
            <div className="absolute top-6 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand/40 to-transparent" />
            <div className="grid grid-cols-5 gap-4">
              {journey.map((s) => (
                <div key={s.n} className="relative">
                  <div className="w-12 h-12 rounded-2xl glass-brand flex items-center justify-center text-brand font-display font-bold mx-auto relative z-10">
                    {s.n}
                  </div>
                  <Card className="glass mt-4 p-4 text-center border-border/40">
                    <div className="font-display font-semibold text-foreground">{s.title}</div>
                    <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{s.desc}</p>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile vertical timeline */}
        <ol className="lg:hidden mt-10 space-y-4 relative border-l border-border/60 pl-6">
          {journey.map((s) => (
            <li key={s.n} className="relative">
              <span className="absolute -left-[34px] w-10 h-10 rounded-xl glass-brand flex items-center justify-center text-brand font-display font-bold text-xs">{s.n}</span>
              <Card className="glass p-4 border-border/40">
                <div className="font-display font-semibold text-foreground">{s.title}</div>
                <p className="text-xs text-muted-foreground mt-1">{s.desc}</p>
              </Card>
            </li>
          ))}
        </ol>
      </section>

      {/* ============== 3. SERVICE DECISION ============== */}
      <section className="container pb-20 lg:pb-28">
        <div className="max-w-2xl">
          <div className="text-[11px] font-semibold text-brand uppercase tracking-wider">Choose your path</div>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mt-2 leading-tight">
            Choose the support path that matches your goal
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-5 mt-10">
          {paths.map((p, i) => (
            <Card
              key={p.title}
              className="glass-strong p-7 border-border/40 shadow-card-hover relative overflow-hidden group"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="absolute -top-20 -right-20 w-48 h-48 rounded-full bg-brand/15 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-brand">{p.tag}</div>
                <div className="w-12 h-12 mt-3 rounded-2xl gradient-brand text-brand-foreground flex items-center justify-center shadow-brand">
                  <p.icon className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-xl text-foreground mt-5">{p.title}</h3>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{p.desc}</p>
                <div className="mt-5 p-3 rounded-xl bg-foreground/[0.03] border border-border/40">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Eligibility hint</div>
                  <div className="text-xs text-foreground/85 mt-1">{p.eligibility}</div>
                </div>
                <Button asChild className="mt-6 w-full gradient-brand shadow-brand hover:opacity-95 font-semibold">
                  <Link to="/register">Start this path <ArrowRight className="ml-1 w-4 h-4" /></Link>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* ============== 4. TRUST / OPERATIONS ============== */}
      <section className="relative border-y border-border/60">
        <div className="absolute inset-0 gradient-sidebar opacity-80" />
        <div className="container relative py-20">
          <div className="max-w-2xl">
            <div className="text-[11px] font-semibold text-brand uppercase tracking-wider">Operations</div>
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mt-2 leading-tight">
              Built for organized onboarding operations
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
            {ops.map((o) => (
              <Card key={o.title} className="glass p-6 border-border/40 shadow-card-hover">
                <div className="w-11 h-11 rounded-xl glass-brand flex items-center justify-center text-brand">
                  <o.icon className="w-5 h-5" />
                </div>
                <div className="font-display font-semibold text-foreground mt-4">{o.title}</div>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{o.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ============== 5. BEFORE YOU APPLY ============== */}
      <section className="container py-20 lg:py-28">
        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-12 items-center">
          <div>
            <div className="text-[11px] font-semibold text-brand uppercase tracking-wider">Preparation</div>
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mt-2 leading-tight">
              Prepare these before starting
            </h2>
            <p className="text-muted-foreground mt-4 leading-relaxed">
              Having these details ready lets you complete the application in a single sitting and avoid back-and-forth with our staff team.
            </p>
            <Button asChild variant="outline" className="mt-6">
              <Link to="/guide">Read full applicant guide</Link>
            </Button>
          </div>
          <Card className="glass-strong p-6 lg:p-8 border-border/40">
            <ul className="grid sm:grid-cols-2 gap-3">
              {checklist.map((c) => (
                <li key={c.label} className="flex items-start gap-3 p-3 rounded-xl bg-foreground/[0.03] border border-border/40 hover:border-brand/40 transition-colors">
                  <div className="w-9 h-9 rounded-lg gradient-brand text-brand-foreground flex items-center justify-center shrink-0">
                    <c.icon className="w-4 h-4" />
                  </div>
                  <div className="text-sm text-foreground/90 leading-snug pt-1.5">{c.label}</div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      {/* ============== 6. PUBLIC vs STAFF ============== */}
      <section className="container pb-20">
        <div className="grid md:grid-cols-2 gap-5">
          <Card className="glass-strong p-8 border-border/40 relative overflow-hidden group">
            <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-brand/15 blur-3xl" />
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl gradient-brand text-brand-foreground flex items-center justify-center shadow-brand">
                <UserCheck className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-2xl text-foreground mt-5">For Applicants</h3>
              <p className="text-muted-foreground mt-3 leading-relaxed">
                Start or continue your registration support process through the public application flow.
              </p>
              <Button asChild className="mt-6 gradient-brand shadow-brand hover:opacity-95 font-semibold">
                <Link to="/register">Apply Now <ArrowRight className="ml-1 w-4 h-4" /></Link>
              </Button>
            </div>
          </Card>
          <Card className="glass-strong p-8 border-border/40 relative overflow-hidden group">
            <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-brand-glow/15 blur-3xl" />
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-foreground/10 text-foreground flex items-center justify-center border border-border/60">
                <Briefcase className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-2xl text-foreground mt-5">For Staff</h3>
              <p className="text-muted-foreground mt-3 leading-relaxed">
                Authorized staff can access dashboards, customer records, follow-ups, PSV scheduling, and operational monitoring.
              </p>
              <Button asChild variant="outline" className="mt-6 border-border/70">
                <Link to="/staff-login">Open Staff Portal <ArrowRight className="ml-1 w-4 h-4" /></Link>
              </Button>
            </div>
          </Card>
        </div>
      </section>

      {/* ============== 7. FAQ ============== */}
      <section className="container pb-20">
        <div className="max-w-2xl mx-auto text-center">
          <div className="text-[11px] font-semibold text-brand uppercase tracking-wider">FAQ</div>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mt-2 leading-tight">
            Answers before you apply
          </h2>
        </div>
        <div className="max-w-2xl mx-auto mt-10 space-y-3">
          {faqs.map((f, i) => {
            const open = openFaq === i;
            return (
              <Card key={f.q} className={`glass border-border/40 overflow-hidden transition-all ${open ? "shadow-brand/20" : ""}`}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : i)}
                  className="w-full flex items-center justify-between gap-4 p-5 text-left"
                  aria-expanded={open}
                >
                  <span className="font-display font-semibold text-foreground">{f.q}</span>
                  <ChevronDown className={`w-4 h-4 text-brand shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
                </button>
                {open && (
                  <div className="px-5 pb-5 -mt-1 text-sm text-muted-foreground leading-relaxed animate-fade-in">
                    {f.a}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </section>

      {/* ============== 8. FINAL CTA ============== */}
      <section className="container pb-24">
        <Card className="relative overflow-hidden rounded-3xl p-10 md:p-16 text-center border-border/40 glass-strong">
          <div className="absolute inset-0 gradient-brand opacity-90" />
          <div className="absolute inset-0 [background-image:radial-gradient(circle_at_30%_20%,hsl(var(--brand-glow)/0.5),transparent_50%)]" />
          <div className="relative">
            <LineChart className="w-10 h-10 mx-auto text-brand-foreground/90" />
            <h2 className="text-3xl md:text-4xl font-display font-bold text-brand-foreground mt-4 tracking-tight">
              Ready to move your application forward?
            </h2>
            <p className="text-brand-foreground/85 mt-3 max-w-xl mx-auto">
              Start with the correct information today so the staff team can assist you faster.
            </p>
            <Button asChild size="lg" className="mt-7 h-12 px-7 bg-foreground text-background hover:bg-foreground/90 font-semibold">
              <Link to="/register">Start Application <ArrowRight className="ml-1.5 w-4 h-4" /></Link>
            </Button>
          </div>
        </Card>
      </section>
    </>
  );
};

export default Home;
