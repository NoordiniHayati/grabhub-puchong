import { Award, FileText, ShieldCheck, ClipboardList, UserCheck, ArrowRight } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const guides = [
  { icon: Award, title: "PSV Guide", desc: "Everything about obtaining your PSV license — courses, costs and timelines." },
  { icon: FileText, title: "Required Documents", desc: "Full checklist for GrabCar and GrabFood applicants." },
  { icon: ShieldCheck, title: "Approval Tips", desc: "Common mistakes to avoid for higher approval chances." },
  { icon: ClipboardList, title: "Registration Process", desc: "Detailed walkthrough of every registration step." },
  { icon: UserCheck, title: "Eligibility Information", desc: "Who qualifies and what conditions apply." },
];

const Guide = () => (
  <>
    <PageHero eyebrow="Guide" title="Read before you register" subtitle="Learn everything you need to know to apply with confidence." />
    <section className="container py-20 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
      {guides.map((g, i) => (
        <Card key={g.title} className="glass p-6 border-border/40 shadow-card-hover group" style={{ animationDelay: `${i * 60}ms` }}>
          <div className="w-12 h-12 rounded-xl glass-brand flex items-center justify-center text-brand">
            <g.icon className="w-5 h-5" />
          </div>
          <h3 className="font-display font-semibold text-foreground mt-5">{g.title}</h3>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{g.desc}</p>
          <Button asChild variant="link" className="px-0 mt-3 text-brand">
            <Link to="/register">Get started <ArrowRight className="w-3.5 h-3.5 ml-1" /></Link>
          </Button>
        </Card>
      ))}
    </section>
  </>
);
export default Guide;
