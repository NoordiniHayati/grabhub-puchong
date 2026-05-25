export const PageHero = ({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) => (
  <section className="gradient-hero border-b border-border relative overflow-hidden">
    <div className="absolute inset-0 pointer-events-none opacity-[0.04] [background-image:linear-gradient(hsl(var(--foreground))_1px,transparent_1px),linear-gradient(90deg,hsl(var(--foreground))_1px,transparent_1px)] [background-size:48px_48px]" />
    <div className="container py-16 md:py-24 text-center relative">
      {eyebrow && (
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-brand text-brand text-xs font-semibold mb-5 animate-fade-in">
          <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
          {eyebrow}
        </div>
      )}
      <h1 className="text-3xl md:text-5xl font-bold text-foreground max-w-3xl mx-auto leading-tight animate-slide-up">{title}</h1>
      {subtitle && <p className="text-base md:text-lg text-muted-foreground mt-4 max-w-2xl mx-auto animate-fade-in">{subtitle}</p>}
    </div>
  </section>
);
