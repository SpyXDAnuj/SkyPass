"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShieldCheck, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useFirestore } from "@/firebase";
import { query, collection, where, getDocs, updateDoc, doc, limit } from "firebase/firestore";

function VerifyContent() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const db = useFirestore();

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 5) {
      toast({ variant: "destructive", title: "Invalid Code", description: "Please enter a 5-digit code." });
      return;
    }

    setLoading(true);
    try {
      // High-speed query to locate the active code
      const q = query(
        collection(db, "passwordResets"),
        where("email", "==", email),
        where("status", "==", "active"),
        limit(10) // Get recent ones to avoid complex index requirements for simple prototypes
      );

      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        toast({ variant: "destructive", title: "Incorrect Code", description: "The sequence is invalid or expired." });
        setLoading(false);
        return;
      }

      // Find the specific matching code in the recent active resets
      const resetDoc = querySnapshot.docs.find(doc => doc.data().code === code);

      if (!resetDoc) {
        toast({ variant: "destructive", title: "Incorrect Code", description: "The 5-digit sequence does not match." });
        setLoading(false);
        return;
      }

      // Deactivate code immediately
      updateDoc(doc(db, "passwordResets", resetDoc.id), {
        status: "used"
      });

      toast({ title: "Verified", description: "Identity confirmed. Proceeding to reset." });
      router.push(`/forgot-password/reset?email=${encodeURIComponent(email)}`);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Verification Error",
        description: "Communication failure. Please try again.",
      });
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-background flex items-center justify-center px-6">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-accent/10 rounded-2xl mb-2">
            <ShieldCheck className="w-6 h-6 text-accent" />
          </div>
          <h1 className="text-3xl font-bold font-headline text-white">Verify Identity</h1>
          <p className="text-muted-foreground font-body text-sm px-8">
            Enter the 5-digit sequence sent to <span className="text-white font-bold">{email}</span>
          </p>
        </div>

        <form onSubmit={handleVerify} className="glass-morphism p-8 rounded-2xl shadow-2xl space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="code" className="text-muted-foreground font-body text-xs uppercase tracking-widest text-center block">5-Digit sequence</Label>
              <Input 
                id="code" 
                type="text" 
                placeholder="0 0 0 0 0" 
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 5))}
                className="h-14 bg-background/50 border-border focus:ring-accent text-center text-3xl font-black tracking-[0.5em]"
                required
                disabled={loading}
              />
            </div>
          </div>

          <Button 
            type="submit" 
            disabled={loading}
            className="w-full h-12 bg-accent hover:bg-accent/90 text-background font-headline rounded-xl shadow-lg transition-all"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="animate-spin w-4 h-4" />
                <span>Authorizing...</span>
              </div>
            ) : "Confirm Code"}
          </Button>
          
          <p className="text-center text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
            Code deactivates after single use
          </p>
        </form>
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center bg-background"><Loader2 className="animate-spin text-primary" /></div>}>
      <VerifyContent />
    </Suspense>
  );
}
