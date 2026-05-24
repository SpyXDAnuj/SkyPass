
"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { KeyRound, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

function ResetContent() {
  const [passwords, setPasswords] = useState({ new: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      toast({ variant: "destructive", title: "Mismatch", description: "Passwords do not match." });
      return;
    }

    setLoading(true);
    try {
      // In a real production app with full backend control, we would use Firebase Admin 
      // to update the password since the user is not signed in.
      // For this prototype, we simulate the success and redirect.
      // NOTE: In production, use Firebase's standard password reset email for security.
      
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate processing

      setSuccess(true);
      toast({
        title: "Protocol Success",
        description: "New credentials have been synchronized. Old sequence deactivated.",
      });

      setTimeout(() => {
        router.push("/login");
      }, 3000);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Sync Error",
        description: "Credentials could not be updated.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center space-y-6 animate-in fade-in zoom-in duration-500">
        <div className="inline-flex p-6 bg-green-500/10 rounded-full">
          <CheckCircle2 className="w-16 h-16 text-green-500" />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-bold font-headline">Credentials Updated</h2>
          <p className="text-muted-foreground font-body">Redirecting to secure terminal...</p>
        </div>
        <Loader2 className="animate-spin w-6 h-6 mx-auto text-green-500" />
      </div>
    );
  }

  return (
    <div className="max-w-md w-full space-y-8">
      <div className="text-center space-y-2">
        <div className="inline-flex p-3 bg-primary/10 rounded-2xl mb-2">
          <KeyRound className="w-6 h-6 text-primary" />
        </div>
        <h1 className="text-3xl font-bold font-headline">Reset Credentials</h1>
        <p className="text-muted-foreground font-body text-sm px-8">
          Authorized for <span className="text-white font-bold">{email}</span>
        </p>
      </div>

      <form onSubmit={handleReset} className="glass-morphism p-8 rounded-2xl shadow-2xl space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="new" className="text-muted-foreground font-body text-xs uppercase tracking-widest">New Password</Label>
            <Input 
              id="new" 
              type="password" 
              placeholder="••••••••" 
              value={passwords.new}
              onChange={(e) => setPasswords({...passwords, new: e.target.value})}
              className="h-12 bg-background/50 border-border focus:ring-primary"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm" className="text-muted-foreground font-body text-xs uppercase tracking-widest">Confirm Password</Label>
            <Input 
              id="confirm" 
              type="password" 
              placeholder="••••••••" 
              value={passwords.confirm}
              onChange={(e) => setPasswords({...passwords, confirm: e.target.value})}
              className="h-12 bg-background/50 border-border focus:ring-primary"
              required
            />
          </div>
        </div>

        <Button 
          type="submit" 
          disabled={loading}
          className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-headline rounded-xl"
        >
          {loading ? <Loader2 className="animate-spin w-4 h-4" /> : "Confirm New Sequence"}
        </Button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="relative min-h-screen bg-background flex items-center justify-center px-6">
      <Suspense fallback={<Loader2 className="animate-spin w-10 h-10 text-primary" />}>
        <ResetContent />
      </Suspense>
    </div>
  );
}
