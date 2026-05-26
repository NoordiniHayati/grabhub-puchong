import { ReactNode } from "react";

export const SectionBadge = ({ children, icon }: { children: ReactNode; icon?: ReactNode }) => (
  <span className="section-pill">
    {icon ? <span className="text-brand">{icon}</span> : <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />}
    {children}
  </span>
);
