import { Search, ArrowRight } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const categories = ["All", "GrabCar", "GrabFood", "PSV", "Reactivation", "Tips"];
const articles = Array.from({ length: 6 }).map((_, i) => ({
  id: i + 1,
  title: `Helpful article title #${i + 1}`,
  excerpt: "A short preview of the article content prepared for the public.",
  category: categories[(i % (categories.length - 1)) + 1],
}));

const Articles = () => (
  <>
    <PageHero eyebrow="Articles" title="Insights, tips & news" subtitle="Stay informed with the latest from Grab Hub Puchong." />
    <section className="container py-14">
      <div className="flex flex-col md:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search articles..." className="pl-10 glass border-border/60 h-11 rounded-full" />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {categories.map((c, i) => (
            <button
              key={c}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-all ${
                i === 0
                  ? "bg-brand text-brand-foreground shadow-brand"
                  : "glass border border-border/50 text-muted-foreground hover:text-foreground hover:border-brand/40"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {articles.map((a, i) => (
          <Card key={a.id} className="glass overflow-hidden border-border/40 shadow-card-hover group" style={{ animationDelay: `${i * 50}ms` }}>
            <div className="h-40 gradient-brand-glow relative overflow-hidden">
              <div className="absolute inset-0 bg-grid opacity-20" />
            </div>
            <div className="p-6">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider text-brand border border-brand/40 bg-brand/5">
                {a.category}
              </span>
              <h3 className="font-display font-semibold text-foreground mt-3 text-lg leading-snug">{a.title}</h3>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{a.excerpt}</p>
              <Button variant="link" className="px-0 mt-3 text-brand">Read more <ArrowRight className="w-3.5 h-3.5 ml-1" /></Button>
            </div>
          </Card>
        ))}
      </div>
      <div className="text-center mt-12">
        <Button variant="outline" className="border-border/70 rounded-full px-8 h-11">Load more</Button>
      </div>
    </section>
  </>
);
export default Articles;
