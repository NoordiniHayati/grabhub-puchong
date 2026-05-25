import { Link } from "react-router-dom";
import { Mail, Phone, MapPin } from "lucide-react";
import { Logo } from "./Logo";

export const Footer = () => (
  <footer className="relative mt-24 border-t border-border/60 overflow-hidden">
    <div className="absolute inset-0 gradient-sidebar" />
    <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full bg-brand/10 blur-[120px] pointer-events-none" />
    <div className="relative container py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
      <div>
        <Logo />
        <p className="text-sm text-muted-foreground mt-4 leading-relaxed">
          Your trusted hub for GrabCar &amp; GrabFood registration, reactivation and PSV guidance.
        </p>
      </div>
      <div>
        <h4 className="font-display font-semibold mb-4 text-foreground">Quick Links</h4>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li><Link to="/about" className="hover:text-brand transition-colors">About Us</Link></li>
          <li><Link to="/services" className="hover:text-brand transition-colors">Services</Link></li>
          <li><Link to="/guide" className="hover:text-brand transition-colors">Guide</Link></li>
          <li><Link to="/articles" className="hover:text-brand transition-colors">Articles</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="font-display font-semibold mb-4 text-foreground">Get Started</h4>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li><Link to="/register" className="hover:text-brand transition-colors">Register Now</Link></li>
          <li><Link to="/contact" className="hover:text-brand transition-colors">Contact Us</Link></li>
          <li><Link to="/staff-login" className="hover:text-brand transition-colors">Staff Login</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="font-display font-semibold mb-4 text-foreground">Contact</h4>
        <ul className="space-y-3 text-sm text-muted-foreground">
          <li className="flex gap-2"><MapPin size={16} className="text-brand mt-0.5" /> Puchong, Selangor</li>
          <li className="flex gap-2"><Phone size={16} className="text-brand mt-0.5" /> +60 — — ——— ——</li>
          <li className="flex gap-2"><Mail size={16} className="text-brand mt-0.5" /> hello@grabhubpuchong.my</li>
        </ul>
      </div>
    </div>
    <div className="relative border-t border-border/60">
      <div className="container py-5 text-xs text-muted-foreground flex flex-col md:flex-row justify-between gap-2">
        <span>© {new Date().getFullYear()} Grab Hub Puchong. All rights reserved.</span>
        <span>Independent service hub. Not affiliated with Grab Holdings.</span>
      </div>
    </div>
  </footer>
);
