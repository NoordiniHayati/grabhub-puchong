import type { ComponentType } from "react";
import { Card } from "@/components/ui/card";

export const StatCard = ({
  label,
  value,
  hint,
  icon: Icon,
  accent = "brand",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: ComponentType<{ className?: string }>;
  accent?: "brand" | "charcoal" | "muted";
}) => (
  <Card className="glass-strong p-5 shadow-card-hover border-border/50 relative overflow-hidden group animate-fade-in">
    <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-brand/10 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
    <div className="relative flex items-start justify-between">
      <div>
        <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">{label}</div>
        <div className="text-3xl font-display font-bold text-foreground mt-2 tracking-tight">{value}</div>
        {hint && <div className="text-xs text-muted-foreground mt-1">{hint}</div>}
      </div>
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 ${
        accent === "brand"
          ? "gradient-brand text-brand-foreground shadow-brand"
          : accent === "charcoal"
          ? "bg-foreground/10 text-foreground"
          : "bg-muted text-muted-foreground"
      }`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
  </Card>
);
