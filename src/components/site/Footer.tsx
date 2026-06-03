import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, ArrowUpRight } from "lucide-react";
import { Logo } from "./Logo";

const linkCls = "text-muted-foreground hover:text-brand transition-colors inline-flex items-center gap-1 group";

export const Footer = () => (
  <footer className="relative mt-24 overflow-hidden">
    <div className="absolute inset-0 gradient-sidebar" />
    <div className="absolute inset-0 bg-dot opacity-[0.4] pointer-events-none" />
    <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full bg-brand/12 blur-[140px] pointer-events-none" />
    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/40 to-transparent" />

    <div className="relative container py-16">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-4">
          <Logo />
          <p className="text-sm text-muted-foreground mt-5 leading-relaxed max-w-sm">
            Your trusted hub for GrabCar &amp; GrabFood registration, reactivation and PSV guidance —
            structured intake, document prep, staff-assisted follow-up.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-brand text-brand text-[11px] font-semibold uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse-brand" />
            Open in Puchong · Office hours
          </div>
        </div>

        <div className="md:col-span-2">
          <h4 className="font-display font-semibold mb-4 text-foreground text-sm uppercase tracking-wider">Explore</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/about" className={linkCls}>About</Link></li>
            <li><Link to="/services" className={linkCls}>Services</Link></li>
            <li><Link to="/guide" className={linkCls}>Guide</Link></li>
            <li><Link to="/articles" className={linkCls}>Articles</Link></li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <h4 className="font-display font-semibold mb-4 text-foreground text-sm uppercase tracking-wider">Get started</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/register" className={linkCls}>Register <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" /></Link></li>
            <li><Link to="/contact" className={linkCls}>Contact</Link></li>
            <li><Link to="/staff-login" className={linkCls}>Staff Portal</Link></li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <h4 className="font-display font-semibold mb-4 text-foreground text-sm uppercase tracking-wider">Legal</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/terms-and-conditions" className={linkCls}>Terms &amp; Conditions</Link></li>
            <li><Link to="/privacy-policy" className={linkCls}>Privacy Policy</Link></li>
            <li><Link to="/marketing-policy" className={linkCls}>Marketing Policy</Link></li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <h4 className="font-display font-semibold mb-4 text-foreground text-sm uppercase tracking-wider">Contact</h4>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-3">
              <span className="w-8 h-8 rounded-lg glass-brand text-brand flex items-center justify-center shrink-0">
                <MapPin size={14} />
              </span>
              <span className="pt-1">Puchong, Selangor</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-8 h-8 rounded-lg glass-brand text-brand flex items-center justify-center shrink-0">
                <Phone size={14} />
              </span>
              <span className="pt-1">+60 — — ——— ——</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-8 h-8 rounded-lg glass-brand text-brand flex items-center justify-center shrink-0">
                <Mail size={14} />
              </span>
              <span className="pt-1">hello@grabhubpuchong.my</span>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <div className="relative border-t border-border/60">
      <div className="container py-5 text-xs text-muted-foreground flex flex-col md:flex-row items-center justify-between gap-2">
        <span>© {new Date().getFullYear()} Grab Hub Puchong. All rights reserved.</span>
        <span>Independent service hub. Not affiliated with Grab Holdings.</span>
      </div>
    </div>
  </footer>
);
