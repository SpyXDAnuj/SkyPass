
"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShieldCheck, Loader2, ArrowLeft } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useFirestore } from "@/firebase";
import { query, collection, where, getDocs, updateDoc, doc, limit } from "firebase/firestore";
import Link from "next/link";

function VerifyAccountContent() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const db = useFirestore();

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) {
      toast({ variant: "destructive", title: "Invalid Sequence", description: "Please enter the 6-digit code." });
      return;
    }

    setLoading(true);
    try {
      const q = query(
        collection(db, "verifications"),
        where("email", "==", email),
        where("status", "==", "active"),
        limit(10)
      );

      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        toast({ variant: "destructive", title: "Access Denied", description: "Verification sequence expired or invalid." });
        setLoading(false);
        return;
      }

      const verifyDoc = querySnapshot.docs.find(doc => doc.data().code === code);

      if (!verifyDoc) {
        toast({ variant: "destructive", title: "Incorrect Code", description: "The 6-digit sequence does not match." });
        setLoading(false);
        return;
      }

      // Deactivate code immediately (one-time use)
      await updateDoc(doc(db, "verifications", verifyDoc.id), {
        status: "used"
      });

      toast({ title: "Identity Confirmed", description: "Welcome back, Operator." });
      
      // Since it's a prototype, we've verified the identity, now we can bypass to dashboard
      // In production, you'd complete the Firebase Auth session here
      router.push("/studio");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Protocol Failure",
        description: "Verification system offline. Please try again.",
      });
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-background flex items-center justify-center px-6">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center space-y-2">
          <Link href="/login" className="flex items-center gap-2 text-muted-foreground hover:text-primary mb-6 w-fit mx-auto transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-xs font-headline uppercase">Abort & Login</span>
          </Link>
          <div className="inline-flex p-3 bg-accent/10 rounded-2xl mb-2">
            <ShieldCheck className="w-6 h-6 text-accent" />
          </div>
          <h1 className="text-3xl font-bold font-headline text-white">Verify Identity</h1>
          <p className="text-muted-foreground font-body text-sm px-8">
            Enter the 6-digit sequence sent to <span className="text-white font-bold">{email}</span>
          </p>
        </div>

        <form onSubmit={handleVerify} className="glass-morphism p-8 rounded-2xl shadow-2xl space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="code" className="text-muted-foreground font-body text-xs uppercase tracking-widest text-center block">6-Digit Sequence</Label>
              <Input 
                id="code" 
                type="text" 
                placeholder="0 0 0 0 0 0" 
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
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
                <span>Verifying...</span>
              </div>
            ) : "Authorize Access"}
          </Button>
          
          <p className="text-center text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
            Sequence expires after a single use
          </p>
        </form>
      </div>
    </div>
  );
}

export default function VerifyAccountPage() {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center bg-background"><Loader2 className="animate-spin text-primary" /></div>}>
      <VerifyAccountContent />
    </Suspense>
  );
}
