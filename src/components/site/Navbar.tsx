import { Link, useNavigate, useLocation } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";
import { Menu, X, LayoutDashboard, UserCog, LogOut, Loader2, Pencil, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "./Logo";
import { useAuth } from "@/context/AuthContext";
import { ROLE_TO_PATH } from "@/lib/supabase";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { canEditHomepage } from "@/lib/homepageContent";
import { useHomepageEdit } from "@/context/HomepageEditContext";

const links = [
  { id: "home", label: "Home" },
  { id: "services", label: "Services" },
  { id: "guide", label: "Guide" },
  { id: "articles", label: "Articles" },
  { id: "contact", label: "Contact" },
  { id: "about", label: "About" },
];

const ROLE_LABEL: Record<string, string> = {
  admin: "Admin",
  boss: "Boss",
  it_tech: "IT Technician",
  super_admin: "Super Admin",
};

const initialsOf = (name?: string | null) =>
  (name ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() ?? "")
    .join("") || "U";

export const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const { profile, session, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { open: openEditor } = useHomepageEdit();

  useEffect(() => {
    if (loading) return;
    if (session && profile && profile.status && profile.status !== "active") {
      signOut().catch(() => {});
    }
  }, [loading, session, profile, signOut]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const [activeId, setActiveId] = useState<string>("home");
  const isHome = location.pathname === "/";

  // Scroll-spy on homepage sections
  useEffect(() => {
    if (!isHome) return;
    const ids = links.map((l) => l.id);
    const els = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHome, location.pathname]);

  const goToSection = useCallback(
    (id: string) => {
      setOpen(false);
      if (!isHome) {
        navigate(`/#${id}`);
        return;
      }
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        setActiveId(id);
        history.replaceState(null, "", `#${id}`);
      }
    },
    [isHome, navigate],
  );

  const isLoggedIn = !!session && !!profile && profile.status === "active";
  const showEditHomepage =
    !loading &&
    isLoggedIn &&
    location.pathname === "/" &&
    canEditHomepage(profile?.role);
  const dashboardPath = profile ? ROLE_TO_PATH[profile.role] : "/staff-login";
  const roleLabel = profile ? ROLE_LABEL[profile.role] ?? profile.role : "";
  const displayName = profile?.full_name?.trim() || "Staff User";
  const photo = profile?.profile_photo_url || undefined;
  const avatarBg = profile?.avatar_color || undefined;

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      toast.success("Signed out");
    } catch {
      toast.error("Sign out failed");
    } finally {
      setSigningOut(false);
      setOpen(false);
    }
  };

  const ProfileMenu = ({ inMobile = false }: { inMobile?: boolean }) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={`flex items-center gap-2.5 rounded-full pl-1 pr-3 py-1 hover:bg-foreground/5 transition-colors ${
            inMobile ? "w-full justify-start" : ""
          }`}
          aria-label="Account menu"
        >
          <Avatar className="w-8 h-8 ring-2 ring-brand/40">
            {photo ? <AvatarImage src={photo} alt={displayName} /> : null}
            <AvatarFallback
              className="text-xs font-semibold text-brand-foreground"
              style={avatarBg ? { backgroundColor: avatarBg } : { background: "hsl(var(--brand))" }}
            >
              {initialsOf(displayName)}
            </AvatarFallback>
          </Avatar>
          <div className="leading-tight text-left">
            <div className="text-sm font-semibold text-foreground max-w-[140px] truncate">{displayName}</div>
            <div className="text-[11px] text-muted-foreground">{roleLabel}</div>
          </div>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem onClick={() => { setOpen(false); navigate(dashboardPath); }}>
          <LayoutDashboard className="w-4 h-4 mr-2" /> Go to Dashboard
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => { setOpen(false); navigate(`${dashboardPath}/biodata`); }}>
          <UserCog className="w-4 h-4 mr-2" /> Biodata &amp; Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut} disabled={signingOut} className="text-destructive focus:text-destructive">
          {signingOut ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <LogOut className="w-4 h-4 mr-2" />}
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <header className="sticky top-0 z-50 pt-3 px-3 md:pt-4 md:px-6">
      <div
        className={`mx-auto max-w-6xl rounded-full transition-all duration-300 ${
          scrolled ? "glass-strong shadow-elev" : "glass"
        }`}
      >
        <div className="flex items-center justify-between h-14 pl-4 pr-2 md:pl-5 md:pr-3">
          <Logo compact />

          {/* Center nav as pill group */}
          <nav className="hidden lg:flex items-center gap-1 bg-foreground/[0.04] rounded-full p-1 border border-border/40">
            {links.map((l) => {
              const isActive = isHome && activeId === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => goToSection(l.id)}
                  className={`relative px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                    isActive
                      ? "text-brand bg-brand/10 ring-1 ring-brand/40 shadow-[0_0_18px_-6px_hsl(var(--brand)/0.6)]"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {l.label}
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-2">
            {isLoggedIn ? (
              <>
                {showEditHomepage && (
                  <Button size="sm" variant="outline" onClick={openEditor} className="gap-1.5 rounded-full">
                    <Pencil className="w-3.5 h-3.5" /> Edit Homepage
                  </Button>
                )}
                <ProfileMenu />
                <Button asChild size="sm" className="gradient-brand shadow-brand rounded-full font-semibold">
                  <Link to="/register">Register <ArrowRight className="w-3.5 h-3.5" /></Link>
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm" className="rounded-full bg-foreground/[0.06] hover:bg-foreground/[0.1] text-foreground">
                  <Link to="/staff-login">Staff Portal</Link>
                </Button>
                <Button asChild size="sm" className="gradient-brand shadow-brand rounded-full font-semibold">
                  <Link to="/register">Register <ArrowRight className="w-3.5 h-3.5" /></Link>
                </Button>
              </>
            )}
          </div>

          <button className="lg:hidden p-2 rounded-full hover:bg-foreground/[0.06]" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden mx-auto max-w-6xl mt-2 rounded-3xl glass-strong p-4 animate-fade-in">
          <div className="flex flex-col gap-1">
            {links.map((l) => {
              const isActive = isHome && activeId === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => goToSection(l.id)}
                  className={`text-left px-4 py-2.5 rounded-full text-sm font-medium ${
                    isActive ? "bg-brand/10 text-brand ring-1 ring-brand/40" : "text-foreground/80"
                  }`}
                >
                  {l.label}
                </button>
              );
            })}
            <div className="h-px my-2 bg-border/60" />
            <Link
              to="/privacy-policy"
              onClick={() => setOpen(false)}
              className="text-left px-4 py-2.5 rounded-full text-sm font-medium text-foreground/80 hover:bg-brand/10 hover:text-brand"
            >
              Privacy Policy
            </Link>
            <div className="h-px my-2 bg-border/60" />
            {isLoggedIn ? (
              <div className="flex flex-col gap-2">
                <ProfileMenu inMobile />
                {showEditHomepage && (
                  <Button size="sm" variant="outline" onClick={() => { setOpen(false); openEditor(); }} className="gap-1.5 justify-start rounded-full">
                    <Pencil className="w-3.5 h-3.5" /> Edit Homepage
                  </Button>
                )}
                <Button asChild size="sm" className="gradient-brand rounded-full">
                  <Link to="/register" onClick={() => setOpen(false)}>Register Now</Link>
                </Button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Button asChild variant="outline" size="sm" className="flex-1 rounded-full">
                  <Link to="/staff-login" onClick={() => setOpen(false)}>Staff Portal</Link>
                </Button>
                <Button asChild size="sm" className="flex-1 gradient-brand rounded-full">
                  <Link to="/register" onClick={() => setOpen(false)}>Register</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
