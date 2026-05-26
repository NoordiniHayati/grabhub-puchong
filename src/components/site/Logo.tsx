import { Link } from "react-router-dom";

const LogoInner = ({ light = false }: { light?: boolean }) => (
  <>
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
  </>
);

export const Logo = ({ light = false, disabled = false }: { light?: boolean; disabled?: boolean }) => {
  if (disabled) {
    return (
      <div className="flex items-center gap-2.5 group select-none" aria-label="Grab Hub Puchong">
        <LogoInner light={light} />
      </div>
    );
  }
  return (
    <Link to="/" className="flex items-center gap-2.5 group">
      <LogoInner light={light} />
    </Link>
  );
};
