import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Car,
  Bike,
  RefreshCw,
  CheckCircle2,
  BookOpen,
  FileText,
  Phone,
  Mail,
  MapPin,
  MessageSquare,
  Users,
  Target,
  Award,
  Clock,
  ChevronsLeft,
  ChevronsRight,
  ChevronsDown,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionBadge } from "@/components/site/SectionBadge";
import { useHomepageContent } from "@/hooks/useHomepageContent";
import { HomepageEditPanel } from "@/components/site/HomepageEditPanel";
import { useHomepageEdit } from "@/context/HomepageEditContext";
import aboutHub from "@/assets/about-hub.jpg";
import heroDriver from "@/assets/hero-driver.jpg";


/* =========================================================
   Grab Hub Puchong — Home (Premium Dark-Green Enterprise)
   Sections: Hero · Services · Guide · Articles · Contact · About
   No backend / routes / business logic changes.
   ========================================================= */

const services = [
  {
    icon: Car,
    tag: "GrabCar · New",
    title: "GrabCar Driver Registration",
    desc: "End-to-end onboarding for new GrabCar drivers — eligibility, documents, PSV and Bolt submission.",
    points: ["Full License (D)", "Document prep", "PSV scheduling"],
  },
  {
    icon: RefreshCw,
    tag: "GrabCar · Reactivation",
    title: "Account Reactivation Support",
    desc: "Structured case prep to bring suspended or inactive GrabCar accounts back online.",
    points: ["Previously registered", "Case review", "Submission support"],
  },
  {
    icon: Bike,
    tag: "GrabFood · New",
    title: "GrabFood Rider Onboarding",
    desc: "Staff-assisted intake for new GrabFood riders across Klang Valley.",
    points: ["B2 / B / P license", "Vehicle check", "Activation tracking"],
  },
];

const guideSteps = [
  { n: "01", title: "Choose service", desc: "Pick GrabCar new, reactivation, or GrabFood new." },
  { n: "02", title: "Eligibility check", desc: "Quick screening on license, IC and record." },
  { n: "03", title: "Submit details", desc: "Personal, vehicle and contact information." },
  { n: "04", title: "Staff verification", desc: "Hub team reviews and prepares your case." },
  { n: "05", title: "Activation", desc: "WhatsApp follow-up until you go live." },
];

const articles = [
  {
    cat: "Guide",
    title: "Documents you need before applying as a GrabCar driver",
    desc: "A practical checklist of every IC, license and vehicle paper required at intake.",
    time: "5 min read",
  },
  {
    cat: "Reactivation",
    title: "Why your GrabCar account got suspended — and how to recover",
    desc: "Common reasons accounts get blocked and the structured path to reactivation.",
    time: "7 min read",
  },
  {
    cat: "GrabFood",
    title: "GrabFood rider onboarding in Klang Valley, explained",
    desc: "From license verification to your first delivery — what to expect in each stage.",
    time: "6 min read",
  },
];

const contactChannels = [
  { icon: MessageSquare, label: "WhatsApp", value: "Fastest reply during office hours", accent: "from-brand to-brand-glow" },
  { icon: Phone, label: "Phone", value: "Direct call to the hub team", accent: "from-brand-glow to-brand" },
  { icon: Mail, label: "Email", value: "hello@grabhubpuchong.my", accent: "from-brand to-brand-dark" },
];

const aboutStats = [
  { icon: Users, value: "1,500+", label: "Applicants supported" },
  { icon: Award, value: "5 yrs", label: "Operating in Puchong" },
  { icon: Clock, value: "< 24h", label: "Avg. first response" },
  { icon: Target, value: "98%", label: "Document accuracy" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.55, delay: i * 0.06, ease: [0.2, 0.7, 0.2, 1] as const } }),
};

const Home = () => {
  const { content, setContent } = useHomepageContent();
  const { editing, close } = useHomepageEdit();

  return (
    <>
      <HomepageEditPanel
        open={editing}
        onOpenChange={(v) => { if (!v) close(); }}
        initial={content}
        onSaved={(next) => setContent(next)}
      />

      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-hero" />
        <div className="absolute inset-0 bg-grid opacity-[0.07] animate-grid pointer-events-none" />
        <div className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-brand/20 blur-[150px] animate-glow" />
        <div className="absolute -bottom-40 right-0 w-[520px] h-[520px] rounded-full bg-brand-glow/15 blur-[150px]" />

        <div className="container relative pt-14 pb-20 lg:pt-20 lg:pb-28 grid lg:grid-cols-[1.05fr_1fr] gap-14 items-center">
          <motion.div initial="hidden" animate="show" variants={fadeUp}>
            <SectionBadge>
              <Sparkles className="w-3.5 h-3.5" />
              Official-style onboarding hub · Puchong
            </SectionBadge>

            <h1 className="mt-6 text-[2.4rem] sm:text-5xl lg:text-[3.75rem] font-display font-bold leading-[1.04] tracking-tight text-foreground">
              From application to activation —{" "}
              <span className="text-gradient-brand">manage your Grab journey with clarity.</span>
            </h1>

            <p className="mt-5 text-base md:text-lg text-muted-foreground max-w-xl leading-relaxed">
              Grab Hub Puchong helps applicants prepare, submit and track GrabCar and GrabFood
              registration support through a structured digital process.
            </p>

            <ul className="mt-7 grid sm:grid-cols-2 gap-2.5 max-w-lg">
              {[
                "Guided registration flow",
                "Eligibility checks first",
                "Walk-in or online intake",
                "Staff-assisted follow-up",
              ].map((b) => (
                <li key={b} className="flex items-center gap-2.5 text-sm text-foreground/85">
                  <span className="w-5 h-5 rounded-md gradient-brand flex items-center justify-center shrink-0 shadow-brand">
                    <CheckCircle2 className="w-3 h-3 text-brand-foreground" />
                  </span>
                  {b}
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-3 mt-9">
              <Button asChild size="lg" className="gradient-brand shadow-brand hover:opacity-95 h-12 px-6 font-semibold rounded-full">
                <Link to="/register">Begin Application <ArrowRight className="ml-1.5 w-4 h-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 px-6 rounded-full border-border/70 bg-foreground/[0.04] backdrop-blur hover:bg-foreground/[0.08]">
                <Link to="/guide"><PlayCircle className="mr-1.5 w-4 h-4" /> View Applicant Guide</Link>
              </Button>
            </div>
          </motion.div>

          {/* Glass dashboard preview */}
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.75, ease: [0.2, 0.7, 0.2, 1] }}
            className="relative"
          >
            <div className="absolute -inset-6 bg-brand/15 rounded-[2.75rem] blur-3xl animate-glow" />
            <Card className="relative glass-strong border-border/40 p-5 shadow-elev rounded-3xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-destructive/70" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400/70" />
                  <div className="w-2.5 h-2.5 rounded-full bg-brand/80" />
                </div>
                <div className="text-[11px] font-mono text-muted-foreground">hub.grabhubpuchong.my</div>
              </div>

              <div className="grid grid-cols-2 gap-3">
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
                    <CalendarClock className="w-3 h-3" /> Follow-Up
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
          </motion.div>
        </div>
      </section>

      {/* ================= SERVICES ================= */}
      <section className="container py-20 lg:py-28">
        <motion.div
          initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }} variants={fadeUp}
          className="max-w-2xl"
        >
          <SectionBadge>What we offer</SectionBadge>
          <h2 className="mt-4 text-3xl md:text-4xl lg:text-5xl font-display font-bold text-foreground leading-[1.1]">
            Services built around <span className="text-gradient-brand">your Grab journey</span>
          </h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            Three structured pathways, one operational pipeline. Pick the one that matches your goal.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-5 mt-12">
          {services.map((s, i) => (
            <motion.div
              key={s.title}
              custom={i}
              initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} variants={fadeUp}
            >
              <Card className="relative h-full glass-strong p-7 border-border/40 shadow-card-hover overflow-hidden group">
                <div className="absolute -top-24 -right-24 w-56 h-56 rounded-full bg-brand/15 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-brand">{s.tag}</div>
                  <div className="w-12 h-12 mt-3 rounded-2xl gradient-brand text-brand-foreground flex items-center justify-center shadow-brand">
                    <s.icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-display font-bold text-xl text-foreground mt-5 leading-snug">{s.title}</h3>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{s.desc}</p>
                  <ul className="mt-5 space-y-2">
                    {s.points.map((p) => (
                      <li key={p} className="flex items-center gap-2 text-xs text-foreground/80">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand shadow-[0_0_10px_hsl(var(--brand))]" />
                        {p}
                      </li>
                    ))}
                  </ul>
                  <Button asChild variant="outline" className="mt-6 w-full rounded-full border-border/60 bg-foreground/[0.03] hover:bg-brand/10 hover:text-brand hover:border-brand/40 transition-colors">
                    <Link to="/services">Learn more <ArrowRight className="ml-1 w-4 h-4" /></Link>
                  </Button>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ================= GUIDE ================= */}
      <section className="relative border-y border-border/60 overflow-hidden">
        <div className="absolute inset-0 gradient-sidebar" />
        <div className="absolute inset-0 bg-dot opacity-[0.5] pointer-events-none" />
        <div className="container relative py-20 lg:py-28 grid lg:grid-cols-[1fr_1.15fr] gap-14 items-center">
          <motion.div
            initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }} variants={fadeUp}
          >
            <SectionBadge><BookOpen className="w-3.5 h-3.5" /> Applicant guide</SectionBadge>
            <h2 className="mt-4 text-3xl md:text-4xl lg:text-5xl font-display font-bold text-foreground leading-[1.1]">
              A clear path from <span className="text-gradient-brand">enquiry to activation</span>
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed max-w-md">
              Five guided stages so you always know what comes next, what to prepare, and who is handling your case.
            </p>
            <Button asChild className="mt-7 gradient-brand shadow-brand rounded-full px-6 h-11 font-semibold">
              <Link to="/guide">Read the full guide <ArrowRight className="ml-1.5 w-4 h-4" /></Link>
            </Button>
          </motion.div>

          <div className="relative">
            <div className="absolute left-[26px] top-2 bottom-2 w-px bg-gradient-to-b from-transparent via-brand/40 to-transparent" />
            <ol className="space-y-4">
              {guideSteps.map((s, i) => (
                <motion.li
                  key={s.n}
                  custom={i}
                  initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} variants={fadeUp}
                  className="relative pl-16"
                >
                  <span className="absolute left-0 top-0 w-[52px] h-[52px] rounded-2xl glass-brand flex items-center justify-center text-brand font-display font-bold text-sm shadow-brand">
                    {s.n}
                  </span>
                  <Card className="glass p-5 border-border/40 hover-glow transition-shadow">
                    <div className="font-display font-semibold text-foreground">{s.title}</div>
                    <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{s.desc}</p>
                  </Card>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ================= ARTICLES ================= */}
      <section className="container py-20 lg:py-28">
        <motion.div
          initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }} variants={fadeUp}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6"
        >
          <div className="max-w-xl">
            <SectionBadge><FileText className="w-3.5 h-3.5" /> Latest articles</SectionBadge>
            <h2 className="mt-4 text-3xl md:text-4xl lg:text-5xl font-display font-bold text-foreground leading-[1.1]">
              Insights from the <span className="text-gradient-brand">hub team</span>
            </h2>
          </div>
          <Button asChild variant="outline" className="rounded-full border-border/60 hover:border-brand/40 hover:text-brand self-start md:self-end">
            <Link to="/articles">All articles <ArrowRight className="ml-1 w-4 h-4" /></Link>
          </Button>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-5 mt-12">
          {articles.map((a, i) => (
            <motion.div
              key={a.title}
              custom={i}
              initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} variants={fadeUp}
            >
              <Card className="group relative h-full glass border-border/40 shadow-card-hover overflow-hidden">
                <div className="relative h-40 overflow-hidden">
                  <div className="absolute inset-0 gradient-brand opacity-90" />
                  <div className="absolute inset-0 [background-image:radial-gradient(circle_at_30%_30%,hsl(var(--brand-glow)/0.6),transparent_55%)]" />
                  <div className="absolute inset-0 bg-grid opacity-20" />
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-background/40 text-brand-foreground backdrop-blur border border-brand-foreground/20">
                      {a.cat}
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="font-display font-semibold text-lg text-foreground leading-snug group-hover:text-brand transition-colors">
                    {a.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed line-clamp-3">{a.desc}</p>
                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                      <Clock className="w-3 h-3" /> {a.time}
                    </span>
                    <Link to="/articles" className="text-xs font-semibold text-brand inline-flex items-center gap-1 hover:gap-2 transition-all">
                      Read <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ================= CONTACT ================= */}
      <section className="relative border-y border-border/60 overflow-hidden">
        <div className="absolute inset-0 gradient-hero opacity-90" />
        <div className="absolute -top-32 right-0 w-[500px] h-[500px] rounded-full bg-brand/15 blur-[140px]" />
        <div className="container relative py-20 lg:py-28">
          <motion.div
            initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }} variants={fadeUp}
            className="max-w-2xl"
          >
            <SectionBadge><MessageSquare className="w-3.5 h-3.5" /> Talk to us</SectionBadge>
            <h2 className="mt-4 text-3xl md:text-4xl lg:text-5xl font-display font-bold text-foreground leading-[1.1]">
              Get in touch with the <span className="text-gradient-brand">hub team</span>
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Reach us through the channel that suits you. We respond fastest on WhatsApp during office hours.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-5 mt-12">
            {contactChannels.map((c, i) => (
              <motion.div
                key={c.label}
                custom={i}
                initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} variants={fadeUp}
              >
                <Card className="relative h-full glass-strong p-7 border-border/40 shadow-card-hover overflow-hidden group">
                  <div className={`absolute -top-20 -right-20 w-48 h-48 rounded-full bg-gradient-to-br ${c.accent} opacity-25 blur-3xl group-hover:opacity-50 transition-opacity duration-500`} />
                  <div className="relative">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${c.accent} text-brand-foreground flex items-center justify-center shadow-brand`}>
                      <c.icon className="w-6 h-6" />
                    </div>
                    <div className="font-display font-bold text-lg text-foreground mt-5">{c.label}</div>
                    <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{c.value}</p>
                    <Button asChild variant="outline" className="mt-5 w-full rounded-full border-border/60 hover:border-brand/40 hover:text-brand">
                      <Link to="/contact">Open <ArrowRight className="ml-1 w-4 h-4" /></Link>
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }} variants={fadeUp}
            className="mt-6"
          >
            <Card className="glass p-6 border-border/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl glass-brand flex items-center justify-center text-brand shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-display font-semibold text-foreground">Visit the hub in Puchong</div>
                  <p className="text-sm text-muted-foreground mt-1">Walk-in support available during office hours.</p>
                </div>
              </div>
              <Button asChild variant="outline" className="rounded-full border-border/60 hover:border-brand/40 hover:text-brand">
                <Link to="/contact">Get directions <ArrowRight className="ml-1 w-4 h-4" /></Link>
              </Button>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* ================= ABOUT ================= */}
      <section className="container py-20 lg:py-28">
        <div className="grid lg:grid-cols-[1.05fr_1fr] gap-14 items-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}
            className="relative"
          >
            <div className="absolute -inset-6 bg-brand/15 rounded-[2.5rem] blur-3xl" />
            <div className="relative rounded-3xl overflow-hidden glass-strong p-2 shadow-elev">
              <div className="relative rounded-[1.4rem] overflow-hidden">
                <img src={aboutHub} alt="Grab Hub Puchong office" className="w-full h-full object-cover aspect-[5/4]" />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <Card className="glass-strong p-4 border-border/40">
                    <div className="grid grid-cols-4 gap-3">
                      {aboutStats.map((s) => (
                        <div key={s.label} className="text-center">
                          <s.icon className="w-4 h-4 mx-auto text-brand" />
                          <div className="text-sm font-display font-bold text-foreground mt-1.5">{s.value}</div>
                          <div className="text-[10px] text-muted-foreground leading-tight mt-0.5">{s.label}</div>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }} variants={fadeUp}
          >
            <SectionBadge>About the hub</SectionBadge>
            <h2 className="mt-4 text-3xl md:text-4xl lg:text-5xl font-display font-bold text-foreground leading-[1.1]">
              A trusted <span className="text-gradient-brand">onboarding partner</span> in Puchong
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Grab Hub Puchong is an independent operations hub helping drivers and riders navigate
              the Grab registration journey — with structured intake, document prep and staff-assisted follow-up.
            </p>

            <div className="mt-7 grid sm:grid-cols-2 gap-3">
              {[
                "Structured applicant pipeline",
                "Clear document checklists",
                "PSV & insurance workflow",
                "WhatsApp-first follow-up",
              ].map((b) => (
                <div key={b} className="flex items-center gap-2.5 text-sm text-foreground/85 p-3 rounded-xl glass border border-border/40">
                  <span className="w-5 h-5 rounded-md gradient-brand flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-3 h-3 text-brand-foreground" />
                  </span>
                  {b}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 mt-7">
              <Button asChild className="gradient-brand shadow-brand rounded-full h-11 px-6 font-semibold">
                <Link to="/about">More about us <ArrowRight className="ml-1.5 w-4 h-4" /></Link>
              </Button>
              <Button asChild variant="outline" className="rounded-full h-11 px-6 border-border/60">
                <Link to="/register">Start application</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ================= FINAL CTA ================= */}
      <section className="container pb-24">
        <motion.div
          initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }} variants={fadeUp}
        >
          <Card className="relative overflow-hidden rounded-3xl p-10 md:p-16 text-center border-border/40 glass-strong">
            <div className="absolute inset-0 gradient-brand opacity-95" />
            <div className="absolute inset-0 [background-image:radial-gradient(circle_at_30%_20%,hsl(var(--brand-glow)/0.55),transparent_55%)]" />
            <div className="absolute inset-0 bg-grid opacity-20" />
            <div className="relative">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-brand-foreground tracking-tight">
                Ready to move your application forward?
              </h2>
              <p className="text-brand-foreground/85 mt-3 max-w-xl mx-auto">
                Start with the right information today so the hub team can assist you faster.
              </p>
              <div className="flex flex-wrap gap-3 justify-center mt-7">
                <Button asChild size="lg" className="h-12 px-7 bg-foreground text-background hover:bg-foreground/90 font-semibold rounded-full">
                  <Link to="/register">Start Application <ArrowRight className="ml-1.5 w-4 h-4" /></Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-12 px-7 rounded-full border-brand-foreground/40 bg-background/10 text-brand-foreground hover:bg-background/20">
                  <Link to="/contact">Talk to us</Link>
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>
      </section>
    </>
  );
};

export default Home;
