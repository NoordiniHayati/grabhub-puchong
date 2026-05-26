import { Link } from "react-router-dom";
import { Car, Bike, ShieldCheck, Award, FileCheck, Check, ArrowRight } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const services = [
  { icon: Car, title: "GrabCar Registration", desc: "Complete onboarding for new GrabCar drivers — from documents to activation.", benefits: ["Document preparation", "Application submission", "Status tracking"] },
  { icon: ShieldCheck, title: "GrabCar Reactivation", desc: "Bring suspended or inactive accounts back to active driving status.", benefits: ["Eligibility review", "Reactivation request", "Follow-up support"] },
  { icon: Bike, title: "GrabFood Registration", desc: "Become a GrabFood rider with our full-cycle registration support.", benefits: ["Quick onboarding", "Vehicle compliance check", "Account activation"] },
  { icon: Award, title: "PSV Guidance", desc: "Step-by-step coaching to obtain your PSV license successfully.", benefits: ["Course guidance", "Test preparation", "Document handling"] },
  { icon: FileCheck, title: "Document Checking", desc: "We verify all paperwork before submission to avoid rejection.", benefits: ["Detailed checklist", "Format validation", "Error prevention"] },
];

const Services = () => (
  <>
    <PageHero
      eyebrow="Services"
      title="Everything you need for GrabCar & GrabFood"
      subtitle="Pick the service that fits you. We'll guide you the rest of the way."
    />
    <section className="container py-20 grid lg:grid-cols-2 gap-6">
      {services.map((s, i) => (
        <Card key={s.title} className="glass-strong p-7 border-border/40 shadow-card-hover relative overflow-hidden group" style={{ animationDelay: `${i * 60}ms` }}>
          <div className="absolute -top-20 -right-20 w-48 h-48 rounded-full bg-brand/15 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative flex gap-5">
            <div className="w-14 h-14 rounded-2xl gradient-brand text-brand-foreground flex items-center justify-center shadow-brand shrink-0">
              <s.icon className="w-7 h-7" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-display font-bold text-foreground">{s.title}</h3>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{s.desc}</p>
              <ul className="mt-4 space-y-1.5">
                {s.benefits.map((b) => (
                  <li key={b} className="flex items-center gap-2 text-sm text-foreground/85">
                    <Check className="w-4 h-4 text-brand" /> {b}
                  </li>
                ))}
              </ul>
              <div className="flex gap-2 mt-6">
                <Button asChild size="sm" className="gradient-brand shadow-brand font-semibold"><Link to="/register">Start Registration <ArrowRight className="w-3.5 h-3.5" /></Link></Button>
                <Button asChild size="sm" variant="outline" className="border-border/70"><Link to="/guide">View Guide</Link></Button>
              </div>
            </div>
          </div>
        </Card>
      ))}
    </section>
  </>
);
export default Services;
