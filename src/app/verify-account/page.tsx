"use client";

import { useState, useEffect, Suspense, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck, Loader2, ArrowLeft } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useFirestore } from "@/firebase";
import { query, collection, where, getDocs, updateDoc, doc, limit } from "firebase/firestore";
import Link from "next/link";
import { cn } from "@/lib/utils";

function VerifyAccountContent() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const db = useFirestore();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleVerify = async (finalCode: string) => {
    if (finalCode.length !== 6) return;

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

      const verifyDoc = querySnapshot.docs.find(doc => doc.data().code === finalCode);

      if (!verifyDoc) {
        toast({ variant: "destructive", title: "Incorrect Code", description: "The 6-digit sequence does not match." });
        setLoading(false);
        return;
      }

      await updateDoc(doc(db, "verifications", verifyDoc.id), {
        status: "used"
      });

      toast({ title: "Identity Confirmed", description: "Welcome to SkyPass terminal." });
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

  useEffect(() => {
    if (code.length === 6 && !loading) {
      handleVerify(code);
    }
  }, [code]);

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

        <div className="glass-morphism p-8 rounded-2xl shadow-2xl space-y-6 relative">
          <div className="flex justify-between gap-2">
            {[...Array(6)].map((_, i) => (
              <div 
                key={i}
                className={cn(
                  "w-12 h-16 flex items-center justify-center text-3xl font-black rounded-xl border transition-all duration-300",
                  code[i] ? "border-green-500 text-green-500 bg-green-500/10 shadow-[0_0_15px_rgba(34,197,94,0.3)]" : "border-border bg-background/50 text-white"
                )}
              >
                {code[i] || ""}
              </div>
            ))}
          </div>

          <input 
            ref={inputRef}
            type="text"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            className="absolute inset-0 opacity-0 cursor-default"
            autoFocus
            disabled={loading}
          />

          {loading && (
            <div className="flex items-center justify-center gap-2 py-2">
              <Loader2 className="animate-spin w-4 h-4 text-accent" />
              <span className="text-[10px] uppercase tracking-[0.2em] font-black text-accent">Authorizing...</span>
            </div>
          )}
          
          <p className="text-center text-[10px] text-muted-foreground uppercase tracking-widest font-bold pt-4">
            Sequence expires after a single use
          </p>
        </div>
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
