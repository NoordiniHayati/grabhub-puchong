import { SectionBadge } from "./SectionBadge";

export const PageHero = ({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) => (
  <section className="relative overflow-hidden border-b border-border/60">
    <div className="absolute inset-0 gradient-hero" />
    <div className="absolute inset-0 bg-grid opacity-[0.07] animate-grid pointer-events-none" />
    <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-brand/20 blur-[140px] animate-glow pointer-events-none" />
    <div className="container py-20 md:py-28 text-center relative">
      {eyebrow && (
        <div className="animate-fade-in flex justify-center mb-5">
          <SectionBadge>{eyebrow}</SectionBadge>
        </div>
      )}
      <h1 className="text-4xl md:text-6xl font-display font-bold text-foreground max-w-3xl mx-auto leading-[1.05] tracking-tight animate-slide-up">
        {title}
      </h1>
      {subtitle && (
        <p className="text-base md:text-lg text-muted-foreground mt-5 max-w-2xl mx-auto animate-fade-in leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  </section>
);
