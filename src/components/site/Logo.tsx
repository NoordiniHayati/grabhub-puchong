import { Link } from "react-router-dom";
import logoMark from "@/assets/logo-grabhub.jpg";

const LogoInner = ({ light = false, compact = false }: { light?: boolean; compact?: boolean }) => (
  <>
    <div className="relative shrink-0">
      <div className="absolute inset-0 rounded-full bg-brand/40 blur-md opacity-70 group-hover:opacity-100 transition-opacity" />
      <img
        src={logoMark}
        alt="Grab Hub Puchong"
        className={`relative rounded-full object-cover ring-1 ring-brand/40 ${compact ? "w-9 h-9" : "w-10 h-10"}`}
        loading="eager"
        decoding="async"
      />
    </div>
    <div className="leading-tight">
      <div className={`font-display font-bold text-base tracking-tight ${light ? "text-charcoal-foreground" : "text-foreground"}`}>
        Grab Hub
      </div>
      <div className="text-[10px] tracking-[0.22em] text-brand font-bold -mt-0.5">PUCHONG</div>
    </div>
  </>
);

export const Logo = ({
  light = false,
  disabled = false,
  compact = false,
}: { light?: boolean; disabled?: boolean; compact?: boolean }) => {
  if (disabled) {
    return (
      <div className="flex items-center gap-2.5 group select-none" aria-label="Grab Hub Puchong">
        <LogoInner light={light} compact={compact} />
      </div>
    );
  }
  return (
    <Link to="/" className="flex items-center gap-2.5 group">
      <LogoInner light={light} compact={compact} />
    </Link>
  );
};
