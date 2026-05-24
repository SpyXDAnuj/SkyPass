
"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShieldCheck, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useFirestore } from "@/firebase";
import { query, collection, where, getDocs, limit, orderBy, updateDoc, doc } from "firebase/firestore";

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
      // Find the active code for this email
      const q = query(
        collection(db, "passwordResets"),
        where("email", "==", email),
        where("status", "==", "active"),
        orderBy("createdAt", "desc"),
        limit(1)
      );

      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        throw new Error("No active reset session found.");
      }

      const resetDoc = querySnapshot.docs[0];
      const data = resetDoc.data();

      if (data.code === code) {
        // Deactivate the code immediately
        await updateDoc(doc(db, "passwordResets", resetDoc.id), {
          status: "used"
        });

        toast({ title: "Identity Verified", description: "Session authorized. You may now reset your password." });
        router.push(`/forgot-password/reset?email=${encodeURIComponent(email)}`);
      } else {
        toast({ variant: "destructive", title: "Verification Failed", description: "Incorrect code sequence." });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Auth Error",
        description: error.message || "Could not verify code.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full space-y-8">
      <div className="text-center space-y-2">
        <div className="inline-flex p-3 bg-accent/10 rounded-2xl mb-2">
          <ShieldCheck className="w-6 h-6 text-accent" />
        </div>
        <h1 className="text-3xl font-bold font-headline">Verify Identity</h1>
        <p className="text-muted-foreground font-body text-sm px-8">
          Enter the 5-digit sequence sent to <span className="text-white font-bold">{email}</span>
        </p>
      </div>

      <form onSubmit={handleVerify} className="glass-morphism p-8 rounded-2xl shadow-2xl space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="code" className="text-muted-foreground font-body text-xs uppercase tracking-widest text-center block">5-Digit Sequence</Label>
            <Input 
              id="code" 
              type="text" 
              placeholder="0 0 0 0 0" 
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 5))}
              className="h-14 bg-background/50 border-border focus:ring-accent text-center text-3xl font-black tracking-[0.5em]"
              required
            />
          </div>
        </div>

        <Button 
          type="submit" 
          disabled={loading}
          className="w-full h-12 bg-accent hover:bg-accent/90 text-background font-headline rounded-xl"
        >
          {loading ? <Loader2 className="animate-spin w-4 h-4" /> : "Verify Code"}
        </Button>
        
        <p className="text-center text-[10px] text-muted-foreground uppercase tracking-widest">
          Code will deactivate upon single use
        </p>
      </form>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <div className="relative min-h-screen bg-background flex items-center justify-center px-6">
      <Suspense fallback={<Loader2 className="animate-spin w-10 h-10 text-primary" />}>
        <VerifyContent />
      </Suspense>
    </div>
  );
}
