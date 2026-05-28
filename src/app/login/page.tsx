
"use client";

import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Mail, Lock, Loader2, HelpCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "@/hooks/use-toast";
import { useAuth, useFirestore } from "@/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useRouter } from "next/navigation";
import { collection, query, where, getDocs, addDoc, serverTimestamp, limit } from "firebase/firestore";
import { sendVerificationCode } from "@/ai/flows/send-verification-code";
import Image from "next/image";
import placeholderData from "@/app/lib/placeholder-images.json";

const RESTRICTED_EMAIL = "hakainshgames@gmail.com";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();

  const logo = placeholderData.placeholderImages.find(img => img.id === "minecraft-logo");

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

      if (userData.tempPasswordOverride) {
        if (userData.tempPasswordOverride !== password) {
          throw new Error("Invalid credentials.");
        }
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }

      const result = await sendVerificationCode({ email });
      
      if (!result.success) {
        throw new Error("Authorization gateway offline.");
      }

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
    <div className="relative min-h-screen bg-[#07090d] flex flex-col items-center justify-center px-6 overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/10 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-md w-full space-y-8 relative z-10">
        <div className="text-center space-y-4">
          <div className="inline-flex mb-2 overflow-hidden rounded-2xl ring-2 ring-primary/20 animate-in fade-in zoom-in duration-1000">
            {logo && (
              <Image 
                src={logo.imageUrl} 
                alt="SkyPass Logo" 
                width={80} 
                height={80} 
                className="object-cover"
                data-ai-hint={logo.imageHint}
              />
            )}
          </div>
          <h1 className="text-5xl font-black font-headline text-white tracking-tighter">SkyPass</h1>
          <p className="text-[10px] uppercase tracking-[0.4em] text-muted-foreground font-bold">Atmospheric Intelligence Hub</p>
        </div>

        <div className="glass-morphism p-10 rounded-[2.5rem]">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-muted-foreground font-bold text-[10px] uppercase tracking-widest px-1">Email Node</Label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="user@skypass.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-12 h-12 bg-black/40 border-white/10 rounded-2xl focus:ring-primary text-white"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <Label htmlFor="pass" className="text-muted-foreground font-bold text-[10px] uppercase tracking-widest">Pass Key</Label>
                  <Link 
                    href="/forgot-password"
                    className="text-[10px] text-primary hover:underline font-bold uppercase tracking-widest"
                  >
                    Forgot?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    id="pass" 
                    type="password" 
                    placeholder="••••••••" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-12 h-12 bg-black/40 border-white/10 rounded-2xl focus:ring-primary text-white"
                    required
                  />
                </div>
              </div>
            </div>

            <Button 
              type="submit" 
              disabled={loading}
              className="w-full h-14 bg-primary hover:bg-primary/90 text-white font-headline font-black text-sm uppercase tracking-widest rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-95"
            >
              {loading ? <Loader2 className="animate-spin" /> : "Login"}
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-white/10" />
              </div>
              <div className="relative flex justify-center text-[8px] uppercase tracking-[0.3em] font-black text-muted-foreground">
                <span className="bg-[#0f1115] px-4 rounded-full border border-white/5 py-1 uppercase">or</span>
              </div>
            </div>

            <GoogleSignInButton />
          </form>
        </div>

        <div className="text-center space-y-6">
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
            New User?{" "}
            <Link href="/register" className="text-primary hover:underline">Register</Link>
          </p>
          <div className="pt-2">
            <Link href="/support" className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] font-black text-muted-foreground hover:text-white transition-colors">
              <HelpCircle className="w-3 h-3" />
              <span>Need Help? <span className="text-primary hover:underline">Support</span></span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
