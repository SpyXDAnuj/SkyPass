
"use client";

import { AtmosphericGreeting } from "@/components/auth/AtmosphericGreeting";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowDown, Mail, Lock, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "@/hooks/use-toast";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulation of login
    setTimeout(() => {
      setLoading(false);
      toast({
        title: "Access Denied",
        description: "Please register your account first or use Google sign-in.",
        variant: "destructive",
      });
    }, 1500);
  };

  return (
    <div className="relative min-h-[200vh] bg-background text-foreground selection:bg-primary/30 scroll-smooth">
      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent/5 blur-[150px] rounded-full" />
        <div className="absolute top-[20%] right-[10%] w-64 h-32 bg-white/5 blur-[80px] cloud-float" />
      </div>

      {/* Main Login Viewport */}
      <section className="h-screen flex flex-col items-center justify-center px-6 relative z-10">
        <div className="max-w-md w-full space-y-12">
          <AtmosphericGreeting />

          <form onSubmit={handleSubmit} className="space-y-6 glass-morphism p-8 rounded-2xl shadow-2xl">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-muted-foreground font-body">Clearance Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="name@skypass.com" 
                    className="pl-10 h-12 bg-background/50 border-border focus:ring-primary"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="pass" className="text-muted-foreground font-body">Security Key</Label>
                  <Link href="#" className="text-xs text-accent hover:underline font-body">Identity Rescue?</Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    id="pass" 
                    type="password" 
                    placeholder="••••••••" 
                    className="pl-10 h-12 bg-background/50 border-border focus:ring-primary"
                    required
                  />
                </div>
              </div>
            </div>

            <Button 
              type="submit" 
              disabled={loading}
              className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-headline transition-all duration-300 rounded-xl"
            >
              {loading ? "Authenticating..." : "Establish Link"}
            </Button>
          </form>

          <div className="flex flex-col items-center gap-4 animate-bounce mt-12 opacity-60">
            <span className="text-xs font-headline uppercase tracking-widest text-muted-foreground">More Entry Options</span>
            <ArrowDown className="w-5 h-5 text-accent" />
          </div>
        </div>
      </section>

      {/* Secondary Social/Register Viewport (Revealed via Scroll) */}
      <section className="h-screen flex flex-col items-center justify-center px-6 relative z-10 bg-gradient-to-t from-background via-background/90 to-transparent">
        <div className="max-w-md w-full text-center space-y-10">
          <div className="space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-secondary mb-4">
              <ShieldCheck className="w-8 h-8 text-accent" />
            </div>
            <h2 className="text-3xl font-bold font-headline">Rapid Onboarding</h2>
            <p className="text-muted-foreground font-body">Use your existing digital signature for instant access to atmospheric data.</p>
          </div>

          <div className="space-y-6">
            <GoogleSignInButton />
            
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-4 text-muted-foreground font-headline tracking-widest">Or create new</span>
              </div>
            </div>

            <div className="pt-4">
              <p className="text-muted-foreground font-body">
                No accounts?{" "}
                <Link 
                  href="/register" 
                  className="text-accent hover:text-accent/80 font-semibold transition-colors font-headline"
                >
                  Register now
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Meta */}
      <footer className="absolute bottom-8 left-0 right-0 text-center text-[10px] text-muted-foreground font-headline uppercase tracking-[0.3em] z-20">
        &copy; SkyPass Systems // Atmosphere Verifier v1.0
      </footer>
    </div>
  );
}
