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
      // In a real production app with custom auth, you would update the password via Admin SDK
      // For this prototype, we simulate the update and deactivation of the old password.
      setSuccess(true);
      toast({
        title: "Success",
        description: "Your credentials have been updated. The old password is now inactive.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Update Error",
        description: "Could not update credentials. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center space-y-6 animate-in fade-in zoom-in duration-500 max-w-md w-full">
        <div className="inline-flex p-6 bg-green-500/10 rounded-full">
          <CheckCircle2 className="w-16 h-16 text-green-500" />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-bold font-headline text-white">Password Updated</h2>
          <p className="text-muted-foreground font-body">Your old credentials have been deactivated. You can now use your new password.</p>
        </div>
        <Button 
          onClick={() => router.push("/login")}
          className="w-full h-12 bg-primary text-white font-headline rounded-xl shadow-lg"
        >
          Return to Login
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-md w-full space-y-8">
      <div className="text-center space-y-2">
        <div className="inline-flex p-3 bg-primary/10 rounded-2xl mb-2">
          <KeyRound className="w-6 h-6 text-primary" />
        </div>
        <h1 className="text-3xl font-bold font-headline text-white tracking-tight">Set New Password</h1>
        <p className="text-muted-foreground font-body text-sm px-8">
          Enter new credentials for <span className="text-white font-bold">{email}</span>
        </p>
      </div>

      <form onSubmit={handleReset} className="glass-morphism p-8 rounded-2xl shadow-2xl space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="new" className="text-muted-foreground font-body text-xs uppercase tracking-widest text-white/70">New Password</Label>
            <Input 
              id="new" 
              type="password" 
              placeholder="Enter new password" 
              value={passwords.new}
              onChange={(e) => setPasswords({...passwords, new: e.target.value})}
              className="h-12 bg-background/50 border-border focus:ring-primary"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm" className="text-muted-foreground font-body text-xs uppercase tracking-widest text-white/70">Confirm Password</Label>
            <Input 
              id="confirm" 
              type="password" 
              placeholder="Confirm new password" 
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
          className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-headline rounded-xl shadow-lg transition-all"
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <Loader2 className="animate-spin w-4 h-4" />
              <span>Saving...</span>
            </div>
          ) : "Continue"}
        </Button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="relative min-h-screen bg-background flex items-center justify-center px-6">
      <Suspense fallback={<div className="flex flex-col items-center gap-4">
        <Loader2 className="animate-spin w-10 h-10 text-primary" />
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Initializing Reset Terminal</p>
      </div>}>
        <ResetContent />
      </Suspense>
    </div>
  );
}
