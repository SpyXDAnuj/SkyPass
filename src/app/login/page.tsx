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
import { collection, query, where, getDocs, addDoc, serverTimestamp, limit } from "firebase/firestore";
import { sendVerificationCode } from "@/ai/flows/send-verification-code";

const RESTRICTED_EMAIL = "hakainshgames@gmail.com";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (email.toLowerCase() === RESTRICTED_EMAIL) {
      toast({
        title: "Security Violation",
        description: "Sorry, but this is personal email of SkyPass",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // 1. Verify account presence
      const q = query(collection(db, "users"), where("email", "==", email), limit(1));
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        toast({
          title: "Account Missing",
          description: "This identifier is not registered in the SkyPass database.",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      const userData = querySnapshot.docs[0].data();

      // 2. Credential Verification
      if (userData.tempPasswordOverride) {
        if (userData.tempPasswordOverride !== password) {
          throw new Error("Invalid credentials.");
        }
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }

      // 3. Dispatch Authorization Sequence
      const result = await sendVerificationCode({ email });
      
      if (!result.success) {
        throw new Error("Authorization gateway offline.");
      }

      // 4. Log the sequence (Non-blocking)
      addDoc(collection(db, "verifications"), {
        email: email,
        code: result.code,
        status: "active",
        createdAt: serverTimestamp()
      });
      
      toast({
        title: "Link Pending",
        description: "Authorization sequence dispatched to your inbox.",
      });

      router.push(`/verify-account?email=${encodeURIComponent(email)}`);
    } catch (error: any) {
      toast({
        title: "Protocol Failure",
        description: error.message || "Failed to establish secure link.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-background flex items-center justify-center px-6 selection:bg-primary/30">
      <div className="max-w-md w-full space-y-8 animate-in fade-in zoom-in duration-500">
        <div className="text-center space-y-2">
          <h1 className="text-6xl font-black font-headline text-white tracking-tighter">SkyPass</h1>
          <p className="text-[10px] uppercase tracking-[0.4em] text-muted-foreground font-bold">Atmospheric Intelligence Hub</p>
        </div>

        <form onSubmit={handleSubmit} className="glass-morphism p-8 rounded-[2.5rem] shadow-2xl space-y-6 border-white/5">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-muted-foreground font-body text-[10px] uppercase tracking-widest text-white/50 px-1">Email</Label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input 
                  id="email" 
                  type="email" 
                  placeholder="operator@skypass.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 h-12 bg-black/20 border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary text-sm px-4 text-white transition-all"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <Label htmlFor="pass" className="text-muted-foreground font-body text-[10px] uppercase tracking-widest text-white/50">Password</Label>
                <Link 
                  href="/forgot-password"
                  className="text-[10px] text-primary hover:text-white transition-colors font-bold uppercase tracking-widest"
                >
                  Forgot Password
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input 
                  id="pass" 
                  type="password" 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 h-12 bg-black/20 border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary text-sm px-4 text-white transition-all"
                  required
                />
              </div>
            </div>
          </div>

          <Button 
            type="submit" 
            disabled={loading}
            className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-headline font-black text-sm uppercase tracking-widest rounded-2xl shadow-lg shadow-primary/20 transition-all active:scale-95"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="animate-spin w-4 h-4" />
                <span>Syncing...</span>
              </div>
            ) : "Login"}
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-white/5" />
            </div>
            <div className="relative flex justify-center text-[8px] uppercase tracking-[0.3em]">
              <span className="bg-background px-4 text-muted-foreground">Secondary Protocol</span>
            </div>
          </div>

          <GoogleSignInButton />
        </form>

        <div className="text-center space-y-6">
          <p className="text-xs text-muted-foreground font-body">
            New User?{" "}
            <Link href="/register" className="text-primary hover:text-white font-black transition-colors">Register</Link>
          </p>
          <div className="pt-2">
            <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] font-black text-muted-foreground">
              <HelpCircle className="w-3 h-3" />
              <span>
                Need Help? <Link href="/support" className="text-primary hover:text-white transition-colors underline underline-offset-8">Support</Link>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}