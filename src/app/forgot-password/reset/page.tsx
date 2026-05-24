"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { KeyRound, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useFirestore } from "@/firebase";
import { collection, query, where, getDocs, updateDoc, doc } from "firebase/firestore";

function ResetContent() {
  const [passwords, setPasswords] = useState({ new: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const db = useFirestore();

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Strict validation: mismatch check
    if (passwords.new !== passwords.confirm) {
      const msg = "the password dont match";
      setError(msg);
      toast({ 
        variant: "destructive", 
        title: "Validation Error", 
        description: msg 
      });
      return;
    }

    setLoading(true);
    try {
      // Find the user profile to apply the override (supports reusing old pass as new)
      const q = query(collection(db, "users"), where("email", "==", email));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const userDoc = querySnapshot.docs[0];
        await updateDoc(doc(db, "users", userDoc.id), {
          tempPasswordOverride: passwords.new,
          lastPasswordReset: new Date().toISOString()
        });
      }

      setSuccess(true);
      toast({
        title: "Update Successful",
        description: "Your new password has been applied. Previous credentials are now inactive.",
      });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: "Could not update the security sequence."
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
          <h2 className="text-3xl font-bold font-headline text-white tracking-tight">Update Successful</h2>
          <p className="text-muted-foreground font-body text-sm">
            You can now use your new credentials to access the terminal.
          </p>
        </div>
        <Button 
          onClick={() => router.push("/login")}
          className="w-full h-12 bg-primary text-white font-headline rounded-xl shadow-lg hover:bg-primary/90 transition-all"
        >
          Return to Login
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-md w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center space-y-2">
        <div className="inline-flex p-3 bg-primary/10 rounded-2xl mb-2">
          <KeyRound className="w-6 h-6 text-primary" />
        </div>
        <h1 className="text-3xl font-bold font-headline text-white tracking-tight">Set New Password</h1>
        <p className="text-muted-foreground font-body text-sm">
          Updating access for <span className="text-white font-bold">{email}</span>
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
              onChange={(e) => {
                setPasswords({...passwords, new: e.target.value});
                setError(null);
              }}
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
              onChange={(e) => {
                setPasswords({...passwords, confirm: e.target.value});
                setError(null);
              }}
              className={`h-12 bg-background/50 border-border focus:ring-primary ${error ? 'border-destructive ring-1 ring-destructive' : ''}`}
              required
            />
            {error && (
              <p className="text-destructive text-[10px] uppercase tracking-wider font-bold flex items-center gap-1 mt-1">
                <AlertCircle className="w-3 h-3" />
                {error}
              </p>
            )}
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
      <Suspense fallback={
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="animate-spin w-10 h-10 text-primary" />
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-bold">Initializing Reset Terminal</p>
        </div>
      }>
        <ResetContent />
      </Suspense>
    </div>
  );
}
