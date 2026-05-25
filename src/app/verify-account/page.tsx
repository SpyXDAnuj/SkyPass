"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck, Loader2, ArrowLeft, Send, RefreshCw } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useFirestore } from "@/firebase";
import { query, collection, where, getDocs, updateDoc, doc, addDoc, serverTimestamp } from "firebase/firestore";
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
      // Simplified query to avoid composite index requirements
      const q = query(
        collection(db, "verifications"),
        where("email", "==", email),
        where("status", "==", "active")
      );

      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        toast({ variant: "destructive", title: "No Active Sequence", description: "Please request a new authorization key." });
        setLoading(false);
        return;
      }

      // Find the most recent code in memory to avoid "Protocol Failure" (missing index error)
      const sortedDocs = querySnapshot.docs.sort((a, b) => {
        const timeA = a.data().createdAt?.toMillis?.() || 0;
        const timeB = b.data().createdAt?.toMillis?.() || 0;
        return timeB - timeA;
      });

      const latestDoc = sortedDocs[0];
      const serverCode = latestDoc.data().code;

      if (serverCode !== code) {
        toast({ variant: "destructive", title: "Sequence Mismatch", description: "The authorization key is incorrect." });
        setLoading(false);
        return;
      }

      // Mark it as used
      await updateDoc(doc(db, "verifications", latestDoc.id), {
        status: "used"
      });

      toast({ title: "Identity Confirmed", description: "Gateway open. Welcome to SkyPass." });
      router.push("/studio");
    } catch (error: any) {
      console.error("Verification error:", error);
      toast({
        variant: "destructive",
        title: "Protocol Failure",
        description: "Failed to verify sequence with security server.",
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
        title: "New Sequence Sent",
        description: "Check your terminal (email) for the 6-digit key.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Dispatch Error",
        description: "Could not send a new verification code.",
      });
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-background flex items-center justify-center px-6">
      <div className="max-w-md w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="text-center space-y-2">
          <Link href="/login" className="flex items-center gap-2 text-muted-foreground hover:text-primary mb-6 w-fit mx-auto transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Abort Sync</span>
          </Link>
          <div className="inline-flex p-4 bg-primary/10 rounded-[2rem] mb-2 ring-1 ring-primary/20">
            <ShieldCheck className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-black font-headline text-white tracking-tighter">Verify Identity</h1>
          <p className="text-muted-foreground font-body text-xs px-8 uppercase tracking-widest leading-relaxed">
            Enter the authorization key dispatched to <br/><span className="text-white font-black">{email}</span>
          </p>
        </div>

        <form onSubmit={handleVerify} className="glass-morphism p-8 rounded-[2.5rem] shadow-2xl space-y-6 border-white/5">
          <div className="space-y-2">
            <Label htmlFor="code" className="text-muted-foreground text-[10px] uppercase tracking-[0.4em] text-white/40 px-1">Authorization Sequence</Label>
            <Input 
              id="code"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="000 000"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="h-16 bg-black/20 border-white/10 focus:ring-primary text-center text-3xl font-black tracking-[0.8em] rounded-2xl"
              required
              autoFocus
              autoComplete="off"
            />
          </div>

          <div className="space-y-3">
            <Button 
              type="submit"
              disabled={loading || code.length !== 6}
              className="w-full h-14 bg-primary hover:bg-primary/90 text-white font-headline font-black text-sm uppercase tracking-widest rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-95"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="animate-spin w-4 h-4" />
                  <span>Verifying...</span>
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
              className="w-full h-10 text-[10px] uppercase tracking-[0.2em] font-black text-muted-foreground hover:text-white transition-colors"
            >
              {resending ? (
                <Loader2 className="animate-spin w-3 h-3 mr-2" />
              ) : (
                <RefreshCw className="w-3 h-3 mr-2" />
              )}
              Resend Sequence
            </Button>
          </div>
          
          <p className="text-center text-[8px] text-muted-foreground uppercase tracking-[0.4em] font-black pt-4 border-t border-white/5">
            Encrypted Authentication Link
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