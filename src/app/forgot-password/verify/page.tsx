
"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck, Loader2, Send, RefreshCw, ArrowLeft } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useFirestore } from "@/firebase";
import { query, collection, where, getDocs, updateDoc, doc, orderBy, addDoc, serverTimestamp } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { sendResetCode } from "@/ai/flows/send-reset-code";
import Link from "next/link";

function VerifyContent() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const db = useFirestore();

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (code.length !== 5) {
      toast({ variant: "destructive", title: "Incomplete Sequence", description: "Please enter the full 5-digit sequence." });
      return;
    }

    setLoading(true);
    try {
      const q = query(
        collection(db, "passwordResets"),
        where("email", "==", email),
        where("status", "==", "active"),
        orderBy("createdAt", "desc")
      );

      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        toast({ variant: "destructive", title: "Incorrect Sequence", description: "No active reset sequence found." });
        setLoading(false);
        return;
      }

      // Check the latest one
      const latestDoc = querySnapshot.docs[0];
      if (latestDoc.data().code !== code) {
        toast({ variant: "destructive", title: "Incorrect Sequence", description: "The authorization key does not match." });
        setLoading(false);
        return;
      }

      const resetDocId = latestDoc.id;
      await updateDoc(doc(db, "passwordResets", resetDocId), {
        status: "used"
      });

      toast({ title: "Verified", description: "Access key accepted. Redirecting to reset terminal." });
      router.push(`/forgot-password/reset?email=${encodeURIComponent(email)}`);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Protocol Error",
        description: "Failed to establish link with security server.",
      });
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      const result = await sendResetCode({ email });
      if (!result.success) throw new Error("Dispatch failure");

      await addDoc(collection(db, "passwordResets"), {
        email: email,
        code: result.code,
        status: "active",
        createdAt: serverTimestamp()
      });

      toast({
        title: "Sequence Dispatched",
        description: "A new 5-digit reset key has been sent.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Dispatch Failure",
        description: "Could not send a new reset key.",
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
            <span className="text-xs font-headline uppercase">Back to Login</span>
          </Link>
          <div className="inline-flex p-3 bg-accent/10 rounded-2xl mb-2">
            <ShieldCheck className="w-6 h-6 text-accent" />
          </div>
          <h1 className="text-3xl font-bold font-headline text-white">Verify Identity</h1>
          <p className="text-muted-foreground font-body text-sm px-8">
            Enter 5-digit sequence for <span className="text-white font-bold">{email}</span>
          </p>
        </div>

        <form onSubmit={handleVerify} className="glass-morphism p-8 rounded-2xl shadow-2xl space-y-6">
          <div className="space-y-2">
            <Label htmlFor="code" className="text-muted-foreground text-xs uppercase tracking-widest text-white/70">5-Digit Key</Label>
            <Input 
              id="code"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="00000"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 5))}
              className="h-12 bg-background/50 border-border focus:ring-primary text-center text-xl font-black tracking-[0.5em]"
              required
              autoFocus
              autoComplete="off"
            />
          </div>

          <div className="space-y-3">
            <Button 
              type="submit"
              disabled={loading || code.length !== 5}
              className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-headline rounded-xl shadow-lg transition-all"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="animate-spin w-4 h-4" />
                  <span>Synchronizing...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Send className="w-4 h-4" />
                  <span>Verify Sequence</span>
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
              Resend Key
            </Button>
          </div>
          
          <p className="text-center text-[10px] text-muted-foreground uppercase tracking-widest font-bold pt-2">
            Authorization Protocol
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
