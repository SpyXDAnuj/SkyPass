
"use client";

import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Mail, Lock, Loader2, HelpCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "@/hooks/use-toast";
import { useAuth, useFirestore } from "@/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useRouter } from "next/navigation";
import { collection, query, where, getDocs, addDoc, serverTimestamp } from "firebase/firestore";
import { sendVerificationCode } from "@/ai/flows/send-verification-code";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // 1. Verify if account exists in telemetry database
      const q = query(collection(db, "users"), where("email", "==", email));
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        toast({
          title: "Access Denied",
          description: "The account is not registered in the SkyPass database.",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      const userData = querySnapshot.docs[0].data();

      // 2. Handle specialized password overrides or standard login
      if (userData.tempPasswordOverride) {
        if (userData.tempPasswordOverride !== password) {
          toast({
            title: "Security Violation",
            description: "Invalid credentials for the specified terminal.",
            variant: "destructive",
          });
          setLoading(false);
          return;
        }
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }

      // 3. Dispatch 6-digit identity verification sequence
      const result = await sendVerificationCode({ email });
      
      if (!result.success) {
        throw new Error("Telemetry dispatch failure");
      }

      await addDoc(collection(db, "verifications"), {
        email: email,
        code: result.code,
        status: "active",
        createdAt: serverTimestamp()
      });
      
      toast({
        title: "Authorization Pending",
        description: "6-digit sequence dispatched to your secure inbox.",
      });

      router.push(`/verify-account?email=${encodeURIComponent(email)}`);
    } catch (error: any) {
      console.error("Login Error:", error);
      toast({
        title: "Protocol Failure",
        description: error.message || "An unexpected error occurred during terminal link.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-background flex items-center justify-center px-6">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold font-headline text-white tracking-tight">Terminal Login</h1>
        </div>

        <form onSubmit={handleSubmit} className="glass-morphism p-8 rounded-2xl shadow-2xl space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-muted-foreground font-body text-xs uppercase tracking-widest text-white/70">Terminal ID (Email)</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input 
                  id="email" 
                  type="email" 
                  placeholder="name@email.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 h-12 bg-background/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-sm px-3 text-white"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="pass" className="text-muted-foreground font-body text-xs uppercase tracking-widest text-white/70">Access Key (Password)</Label>
                <Link 
                  href="/forgot-password"
                  className="text-xs text-primary hover:text-primary/80 transition-colors font-body underline underline-offset-4"
                >
                  Forgot Key?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input 
                  id="pass" 
                  type="password" 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 h-12 bg-background/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-sm px-3 text-white"
                  required
                />
              </div>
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
                <span>Synchronizing...</span>
              </div>
            ) : "Establish Link"}
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase tracking-[0.2em]">
              <span className="bg-background px-4 text-muted-foreground">Secondary Auth</span>
            </div>
          </div>

          <GoogleSignInButton />
        </form>

        <div className="text-center space-y-4">
          <p className="text-sm text-muted-foreground font-body">
            New operator?{" "}
            <Link href="/register" className="text-primary hover:text-primary/80 font-bold transition-colors">Register Account</Link>
          </p>
          <div className="pt-2">
            <div 
              className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] font-black text-muted-foreground transition-colors group"
            >
              <HelpCircle className="w-3 h-3 group-hover:scale-110 transition-transform" />
              <span>
                Need Help ? <Link href="/support" className="text-primary hover:text-primary/80 transition-colors underline underline-offset-4">Support</Link>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
