
"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck, Loader2, ArrowLeft, Send, RefreshCw } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useFirestore } from "@/firebase";
import { query, collection, where, getDocs, updateDoc, doc, orderBy, addDoc, serverTimestamp } from "firebase/firestore";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { sendVerificationCode } from "@/ai/flows/send-verification-code";

function VerifyAccountContent() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const db = useFirestore();

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (code.length !== 6) {
      toast({ variant: "destructive", title: "Incomplete Sequence", description: "Please enter the full 6-digit sequence." });
      return;
    }

    setLoading(true);
    try {
      // Find the most recent active verification code for this email
      const q = query(
        collection(db, "verifications"),
        where("email", "==", email),
        where("status", "==", "active"),
        orderBy("createdAt", "desc")
      );

      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        toast({ variant: "destructive", title: "Access Denied", description: "No active verification sequence found." });
        setLoading(false);
        return;
      }

      // Check the latest one
      const latestDoc = querySnapshot.docs[0];
      if (latestDoc.data().code !== code) {
        toast({ variant: "destructive", title: "Incorrect Code", description: "The sequence does not match our records." });
        setLoading(false);
        return;
      }

      // Mark it as used
      await updateDoc(doc(db, "verifications", latestDoc.id), {
        status: "used"
      });

      toast({ title: "Identity Confirmed", description: "Welcome to SkyPass terminal." });
      router.push("/studio");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Protocol Failure",
        description: "Verification system link failure. Please try again.",
      });
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      const result = await sendVerificationCode({ email });
      if (!result.success) throw new Error("Dispatch failure");

      await addDoc(collection(db, "verifications"), {
        email: email,
        code: result.code,
        status: "active",
        createdAt: serverTimestamp()
      });

      toast({
        title: "Sequence Dispatched",
        description: "A new 6-digit code has been sent to your inbox.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Dispatch Failure",
        description: "Could not send a new verification code.",
      });
    } finally {
      setResending(false);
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
            Enter sequence for <span className="text-white font-bold">{email}</span>
          </p>
        </div>

        <form onSubmit={handleVerify} className="glass-morphism p-8 rounded-2xl shadow-2xl space-y-6">
          <div className="space-y-2">
            <Label htmlFor="code" className="text-muted-foreground text-xs uppercase tracking-widest text-white/70">6-Digit Sequence</Label>
            <Input 
              id="code"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="000000"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="h-12 bg-background/50 border-border focus:ring-primary text-center text-xl font-black tracking-[0.5em]"
              required
              autoFocus
              autoComplete="off"
            />
          </div>

          <div className="space-y-3">
            <Button 
              type="submit"
              disabled={loading || code.length !== 6}
              className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-headline rounded-xl shadow-lg transition-all"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="animate-spin w-4 h-4" />
                  <span>Authorizing...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Send className="w-4 h-4" />
                  <span>Verify Identity</span>
                </div>
              )}
            </Button>
            
            <Button
              type="button"
              variant="ghost"
              disabled={resending}
              onClick={handleResend}
              className="w-full h-10 text-xs uppercase tracking-widest font-bold text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all"
            >
              {resending ? (
                <Loader2 className="animate-spin w-3 h-3 mr-2" />
              ) : (
                <RefreshCw className="w-3 h-3 mr-2" />
              )}
              Resend Code
            </Button>
          </div>
          
          <p className="text-center text-[10px] text-muted-foreground uppercase tracking-widest font-bold pt-2">
            Numeric Authentication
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
