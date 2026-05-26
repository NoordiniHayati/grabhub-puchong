import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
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
  UserPlus,
  RotateCcw,
  BookOpenCheck,
  ClipboardCheck,
  ShoppingBag,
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
    icon: UserPlus,
    title: "New Registration",
    desc: "Complete your GrabCar or GrabFood driver registration with step-by-step guidance.",
  },
  {
    icon: RotateCcw,
    title: "Account Reactivation",
    desc: "Fast and professional reactivation support exclusively for GrabCar accounts. Grab rider applications are currently not accepted.",
  },
  {
    icon: BookOpenCheck,
    title: "PSV Guidance",
    desc: "Get expert advice on PSV license requirements and application procedures.",
  },
  {
    icon: ClipboardCheck,
    title: "Walk-in Register",
    desc: "Visit us in person and receive immediate, personalised support from our team.",
  },
  {
    icon: ShoppingBag,
    title: "Collect Bag GrabFood Rider",
    desc: "Bring IC and driving license. If age 65+, medical check-up required. Prepare RM150 for Grab top-up.",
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
  const location = useLocation();

  // Scroll to hash section on mount / hash change (e.g. /#services)
  useEffect(() => {
    const hash = location.hash?.replace("#", "");
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }
    // Wait a tick for sections to mount
    const t = setTimeout(() => {
      const el = document.getElementById(hash);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
    return () => clearTimeout(t);
  }, [location.hash, location.key]);

  return (
    <>
      <HomepageEditPanel
        open={editing}
        onOpenChange={(v) => { if (!v) close(); }}
        initial={content}
        onSaved={(next) => setContent(next)}
      />

      {/* ================= HERO (original layout, modernized) ================= */}
      <section id="home" className="relative overflow-hidden scroll-mt-24">
        <div className="absolute inset-0 gradient-hero" />
        <div className="absolute inset-0 bg-grid opacity-[0.06] animate-grid pointer-events-none" />
        <div className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-brand/20 blur-[150px] animate-glow" />
        <div className="absolute -bottom-40 right-0 w-[520px] h-[520px] rounded-full bg-brand-glow/12 blur-[150px]" />

        <div className="container relative pt-10 pb-10 md:pt-14 md:pb-14">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
            className="relative rounded-[2rem] md:rounded-[2.5rem] p-1 shadow-elev"
            style={{ background: "linear-gradient(135deg, hsl(var(--brand) / 0.55), hsl(var(--brand-glow) / 0.25) 45%, hsl(var(--brand) / 0.55))" }}
          >
            <div className="absolute -inset-4 rounded-[2.75rem] bg-brand/15 blur-3xl pointer-events-none animate-glow" />

            <div className="relative rounded-[1.85rem] md:rounded-[2.3rem] glass-strong overflow-hidden">
              <div className="grid lg:grid-cols-[1.05fr_1fr] gap-8 lg:gap-10 p-6 sm:p-10 lg:p-14 items-center">
                {/* LEFT — headline + copy + CTA (matches original positioning) */}
                <div className="relative">
                  <motion.h1
                    initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.1 }}
                    className="font-display font-bold uppercase tracking-tight text-foreground leading-[1.02] text-[2.4rem] sm:text-5xl lg:text-[3.6rem]"
                  >
                    <span className="block">Start Earning</span>
                    <span className="block mt-2 text-gradient-brand drop-shadow-[0_0_24px_hsl(var(--brand)/0.45)]">
                      With Grab
                    </span>
                    <span className="block mt-2">Today</span>
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.2 }}
                    className="mt-6 text-base md:text-[1.05rem] text-muted-foreground max-w-xl leading-relaxed"
                  >
                    Join thousands of drivers in Puchong who are earning flexible income on their own
                    schedule. Whether you want to drive passengers or deliver food, we'll help you get started.
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.3 }}
                    className="mt-9 flex items-center gap-3 sm:gap-5"
                  >
                    <ChevronsLeft className="w-6 h-6 sm:w-7 sm:h-7 text-brand/70 animate-pulse" />
                    <Link
                      to="/register"
                      className="group relative inline-flex items-center justify-center gap-2 px-7 sm:px-9 h-12 sm:h-14 rounded-md gradient-brand text-brand-foreground font-display font-bold uppercase tracking-wider text-sm sm:text-base shadow-brand hover:shadow-neon transition-all hover:-translate-y-0.5"
                    >
                      <span>Register Now</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      <span className="absolute inset-0 rounded-md ring-1 ring-brand-foreground/20 pointer-events-none" />
                    </Link>
                    <ChevronsRight className="w-6 h-6 sm:w-7 sm:h-7 text-brand/70 animate-pulse" />
                  </motion.div>
                </div>

                {/* RIGHT — driver image (matches original) */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }}
                  className="relative"
                >
                  <div className="absolute -inset-3 rounded-3xl bg-brand/20 blur-2xl" />
                  <div className="relative rounded-2xl md:rounded-3xl overflow-hidden border border-brand/30 shadow-neon">
                    <img
                      src={heroDriver}
                      alt="Grab driver and passenger"
                      className="w-full h-full object-cover aspect-[16/10] transition-transform duration-[1.2s] hover:scale-105"
                      loading="eager"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent pointer-events-none" />
                  </div>
                  <div className="mt-3 text-xs uppercase tracking-[0.2em] text-muted-foreground/80 pl-1">
                    Driver
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>

          {/* Scroll-down indicator (matches original) */}
          <div className="flex justify-center mt-10">
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              className="text-brand/60"
              aria-hidden
            >
              <ChevronsDown className="w-8 h-8" />
            </motion.div>
          </div>
        </div>
      </section>


      {/* ================= SERVICES (white cards w/ green border) ================= */}
      <section id="services" className="relative container py-20 lg:py-28 scroll-mt-24">
        <motion.div
          initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }} variants={fadeUp}
          className="flex justify-center"
        >
          <SectionBadge>What We Offer</SectionBadge>
        </motion.div>

        {/* Row 1: 3 cards · Row 2: 2 centered cards */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 max-w-6xl mx-auto">
          {services.map((s, i) => {
            // lg layout: first 3 span 2 cols each; last 2 span 3 cols each, centered
            const lgSpan = i < 3 ? "lg:col-span-2" : "lg:col-span-3";
            return (
              <motion.div
                key={s.title}
                custom={i}
                initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} variants={fadeUp}
                className={lgSpan}
              >
                <div className="group relative h-full rounded-3xl p-[1.5px] bg-gradient-to-br from-brand/60 via-brand/30 to-brand/60 transition-all duration-300 hover:from-brand hover:via-brand-glow hover:to-brand hover:shadow-[0_18px_50px_-10px_hsl(var(--brand)/0.55)] hover:-translate-y-1">
                  <div className="absolute -inset-2 rounded-[1.75rem] bg-brand/20 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                  <div className="relative h-full rounded-[1.4rem] bg-white p-7 md:p-8 flex flex-col">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-brand bg-brand/5 ring-1 ring-brand/20 group-hover:ring-brand/50 group-hover:bg-brand/10 transition-all">
                      <s.icon className="w-8 h-8" strokeWidth={2} />
                    </div>
                    <h3 className="mt-6 font-display font-bold text-[1.35rem] md:text-2xl text-slate-900 leading-snug tracking-tight">
                      {s.title}
                    </h3>
                    <p className="mt-3 text-[15px] text-slate-700 leading-relaxed">
                      {s.desc}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>



      {/* ================= GUIDE ================= */}
      <section id="guide" className="relative border-y border-border/60 overflow-hidden scroll-mt-24">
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
      <section id="articles" className="container py-20 lg:py-28 scroll-mt-24">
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
      <section id="contact" className="relative border-y border-border/60 overflow-hidden scroll-mt-24">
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
      <section id="about" className="container py-20 lg:py-28 scroll-mt-24">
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
