import { Link } from "react-router-dom";
import { Target, Eye, Heart, Award, CheckCircle2 } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { SectionBadge } from "@/components/site/SectionBadge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const pillars = [
  { icon: Target, t: "Mission", d: "Empower applicants with clarity & speed." },
  { icon: Eye, t: "Vision", d: "The most trusted Grab service hub in Malaysia." },
  { icon: Heart, t: "Values", d: "Honesty, care, and excellence." },
  { icon: Award, t: "Quality", d: "Every application handled with detail." },
];

const why = [
  "Experienced team", "Structured process", "Personal guidance",
  "Fast turnaround", "Honest advice", "Local presence",
];

const About = () => (
  <>
    <PageHero
      eyebrow="About Us"
      title="Helping people start their Grab journey, one applicant at a time"
      subtitle="Grab Hub Puchong is a dedicated service hub focused on quality, clarity, and human support."
    />

    <section className="container py-20 grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center">
      <div className="animate-slide-up">
        <SectionBadge>Who we are</SectionBadge>
        <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mt-4 leading-tight">
          A focused team behind every successful application
        </h2>
        <p className="text-muted-foreground mt-5 leading-relaxed">
          We are a team of dedicated specialists in Puchong who help individuals register, reactivate, and prepare their GrabCar or GrabFood applications. Our hub combines structured processes with friendly support to make every step easy.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {pillars.map((c) => (
          <Card key={c.t} className="glass p-6 border-border/40 shadow-card-hover">
            <div className="w-11 h-11 rounded-xl glass-brand flex items-center justify-center text-brand">
              <c.icon className="w-5 h-5" />
            </div>
            <div className="font-display font-semibold text-foreground mt-4">{c.t}</div>
            <div className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{c.d}</div>
          </Card>
        ))}
      </div>
    </section>

    <section className="relative border-y border-border/60">
      <div className="absolute inset-0 gradient-sidebar opacity-80" />
      <div className="container relative py-20">
        <div className="text-center max-w-2xl mx-auto">
          <div className="flex justify-center mb-4"><SectionBadge>Why choose us</SectionBadge></div>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground leading-tight">
            Built on consistency, trust, and care
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5 mt-12">
          {why.map((w) => (
            <Card key={w} className="glass p-6 border-border/40 shadow-card-hover">
              <CheckCircle2 className="w-5 h-5 text-brand" />
              <div className="font-display font-semibold text-foreground mt-3">{w}</div>
            </Card>
          ))}
        </div>
      </div>
    </section>

    <section className="container py-20 text-center">
      <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground">Let's get you started</h2>
      <p className="text-muted-foreground mt-3">Whether you're new or reactivating, we'll handle the heavy lifting.</p>
      <div className="flex justify-center flex-wrap gap-3 mt-7">
        <Button asChild size="lg" className="gradient-brand shadow-brand h-12 px-6 font-semibold"><Link to="/register">Register Now</Link></Button>
        <Button asChild size="lg" variant="outline" className="h-12 px-6 border-border/70"><Link to="/staff-login">Staff Login</Link></Button>
      </div>
    </section>
  </>
);
export default About;
