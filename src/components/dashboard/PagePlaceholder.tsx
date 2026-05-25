import { Card } from "@/components/ui/card";
import { Sparkles } from "lucide-react";

export const PagePlaceholder = ({ title, description }: { title: string; description?: string }) => (
  <div className="animate-fade-in">
    <h1 className="text-2xl font-display font-bold text-foreground mb-1">{title}</h1>
    {description && <p className="text-sm text-muted-foreground mb-6">{description}</p>}
    <Card className="glass p-14 text-center border-dashed border-border/60">
      <div className="w-14 h-14 rounded-2xl gradient-brand text-brand-foreground flex items-center justify-center mx-auto mb-5 shadow-brand animate-pulse-brand">
        <Sparkles className="w-6 h-6" />
      </div>
      <h3 className="font-display font-semibold text-foreground text-lg">Module ready</h3>
      <p className="text-sm text-muted-foreground mt-2 max-w-md mx-auto">
        UI structure prepared. Connected to live data when available.
      </p>
    </Card>
  </div>
);
