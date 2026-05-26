import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, MessageCircle, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/Logo";

const RegistrationSuccess = () => {
  const [params] = useSearchParams();
  const isWalkIn = params.get("walk_in") === "1";
  return (
    <div className="min-h-screen flex items-center justify-center gradient-hero p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-[0.06] animate-grid pointer-events-none" />
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-brand/20 blur-[140px] animate-glow pointer-events-none" />
      <div className="w-full max-w-lg relative animate-slide-up">
        <div className="flex justify-center mb-6"><Logo /></div>
        <Card className="glass-strong p-10 text-center border-border/40 shadow-elev">
          <div className="w-20 h-20 rounded-2xl gradient-brand text-brand-foreground mx-auto flex items-center justify-center shadow-brand animate-pulse-brand">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground mt-6 leading-tight">
            {isWalkIn ? "Your walk-in registration has been submitted." : "Thank you for registering with Grab Hub Puchong."}
          </h1>
          <p className="text-muted-foreground mt-3 leading-relaxed">
            {isWalkIn
              ? "Our staff will assist you shortly."
              : "Our dedicated team will contact you shortly via WhatsApp to proceed with your application."}
          </p>
          {!isWalkIn && (
            <div className="mt-6 p-4 glass-brand rounded-2xl flex items-start gap-3 text-left">
              <MessageCircle className="w-5 h-5 text-brand mt-0.5 shrink-0" />
              <div className="text-sm text-foreground/90">
                Please keep your phone accessible and check your <strong className="text-brand">WhatsApp</strong> for updates from our team.
              </div>
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-3 mt-8">
            <Button asChild className="flex-1 gradient-brand shadow-brand font-semibold">
              <Link to={isWalkIn ? "/walk-in-registration" : "/register"}>
                Register Another <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="flex-1 border-border/70"><Link to="/">Back to Home</Link></Button>
          </div>
        </Card>
      </div>
    </div>
  );
};
export default RegistrationSuccess;
