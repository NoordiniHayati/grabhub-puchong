import { Link } from "react-router-dom";

export const Logo = ({ light = false }: { light?: boolean }) => (
  <Link to="/" className="flex items-center gap-2.5 group">
    <div className="relative">
      <div className="absolute inset-0 gradient-brand rounded-xl blur-md opacity-60 group-hover:opacity-90 transition-opacity" />
      <div className="relative w-9 h-9 rounded-xl gradient-brand flex items-center justify-center shadow-brand group-hover:scale-105 transition-transform">
        <span className="text-brand-foreground font-bold text-lg">G</span>
      </div>
    </div>
    <div className="leading-tight">
      <div className={`font-display font-bold text-base tracking-tight ${light ? "text-charcoal-foreground" : "text-foreground"}`}>
        Grab Hub
      </div>
      <div className="text-[10px] tracking-[0.18em] text-brand font-bold -mt-0.5">PUCHONG</div>
    </div>
  </Link>
);
