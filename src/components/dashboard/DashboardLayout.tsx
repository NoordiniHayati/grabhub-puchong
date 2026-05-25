import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LogOut, Menu, Loader2, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useState, type ComponentType } from "react";
import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { GlobalSearch } from "@/components/dashboard/GlobalSearch";
import { NotificationBell } from "@/components/dashboard/NotificationBell";

const initialsOf = (name?: string | null) =>
  (name ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() ?? "")
    .join("") || "U";

export type SidebarItem = { label: string; to: string; icon: ComponentType<{ className?: string }> };

interface Props {
  role: string;
  roleLabel: string;
  items: SidebarItem[];
}

export const DashboardLayout = ({ role, roleLabel, items }: Props) => {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const { signOut, profile } = useAuth();
  const navigate = useNavigate();
  const displayName = profile?.full_name?.trim() || "Staff User";
  const photo = profile?.profile_photo_url || undefined;
  const avatarBg = profile?.avatar_color || undefined;

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      navigate("/staff-login", { replace: true });
    } catch (e) {
      toast.error("Sign out failed. Please try again.");
      setSigningOut(false);
    }
  };
  return (
    <div className="min-h-screen flex bg-background w-full">
      {/* Sidebar */}
      <aside
        className={`${open ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 fixed lg:sticky top-0 left-0 z-40 h-screen ${collapsed ? "w-16" : "w-64"} gradient-sidebar text-foreground flex flex-col transition-all duration-300 border-r border-border/60 shadow-elev`}
      >
        <div className={`h-16 flex items-center border-b border-border/60 ${collapsed ? "justify-center px-2" : "justify-between px-5"}`}>
          {!collapsed && <Logo />}
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden lg:inline-flex items-center justify-center w-8 h-8 rounded-md text-muted-foreground hover:bg-foreground/5 hover:text-foreground transition-colors"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>
        {!collapsed && (
          <div className="px-5 py-4 border-b border-border/60">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Role</div>
            <div className="text-sm font-display font-semibold mt-0.5 text-gradient-brand">{roleLabel}</div>
          </div>
        )}
        <TooltipProvider delayDuration={0}>
          <nav className={`flex-1 overflow-y-auto py-4 ${collapsed ? "px-2 space-y-2" : "px-3 space-y-1"}`}>
            {items.map((it) => {
              const link = (
                <NavLink
                  key={it.to}
                  to={it.to}
                  end
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center ${collapsed ? "justify-center h-11 px-0 py-0" : "gap-3 px-3 py-2.5"} rounded-lg text-sm transition-all duration-200 relative group ${
                      isActive
                        ? "gradient-brand text-brand-foreground font-semibold shadow-brand"
                        : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
                    }`
                  }
                >
                  <it.icon className="w-4 h-4 shrink-0" />
                  {!collapsed && <span>{it.label}</span>}
                </NavLink>
              );
              return collapsed ? (
                <Tooltip key={it.to}>
                  <TooltipTrigger asChild>{link}</TooltipTrigger>
                  <TooltipContent side="right">{it.label}</TooltipContent>
                </Tooltip>
              ) : (
                link
              );
            })}
          </nav>
          <div className={`border-t border-border/60 ${collapsed ? "p-2" : "p-3"}`}>
            {collapsed ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={signingOut}
                    onClick={handleSignOut}
                    className="w-full text-muted-foreground hover:text-foreground hover:bg-foreground/5"
                    aria-label="Sign out"
                  >
                    {signingOut ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="right">{signingOut ? "Signing out..." : "Sign out"}</TooltipContent>
              </Tooltip>
            ) : (
              <Button
                variant="ghost"
                disabled={signingOut}
                onClick={handleSignOut}
                className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-foreground/5"
              >
                {signingOut ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <LogOut className="w-4 h-4 mr-2" />}
                {signingOut ? "Signing out..." : "Sign out"}
              </Button>
            )}
          </div>
        </TooltipProvider>
      </aside>

      {open && <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={() => setOpen(false)} />}

      {/* Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 glass-strong border-b border-border/60 flex items-center px-4 lg:px-6 gap-4">
          <button onClick={() => setOpen(true)} className="lg:hidden text-foreground"><Menu /></button>
          <GlobalSearch role={role} />
          <div className="flex-1 md:hidden" />
          <NotificationBell />
          <div className="flex items-center gap-2 pl-3 border-l border-border/60">
            <Avatar className="w-9 h-9 ring-2 ring-brand/30">
              {photo ? <AvatarImage src={photo} alt={displayName} /> : null}
              <AvatarFallback
                className="text-xs font-semibold text-brand-foreground"
                style={avatarBg ? { backgroundColor: avatarBg } : { background: "hsl(var(--brand))" }}
              >
                {initialsOf(displayName) || role.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="hidden sm:block leading-tight">
              <div className="text-sm font-semibold text-foreground">{displayName}</div>
              <div className="text-xs text-muted-foreground">{roleLabel}</div>
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-8 overflow-x-hidden page-enter"><Outlet /></main>
      </div>
    </div>
  );
};
