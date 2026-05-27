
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
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const RESTRICTED_EMAIL = "hakainshgames@gmail.com";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();

  const minecraftImg = PlaceHolderImages.find(img => img.id === 'minecraft-theme');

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
    <div className="relative min-h-screen minecraft-sky flex flex-col items-center justify-center px-6 overflow-hidden">
      {minecraftImg && (
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <Image 
            src={minecraftImg.imageUrl} 
            alt="Minecraft Background" 
            fill 
            className="object-cover"
            data-ai-hint={minecraftImg.imageHint}
          />
        </div>
      )}
      
      <div className="max-w-md w-full space-y-8 relative z-10">
        <div className="text-center space-y-2">
          <h1 className="text-7xl font-black font-headline text-white drop-shadow-[4px_4px_0px_rgba(0,0,0,1)] tracking-tighter">SkyPass</h1>
          <p className="text-xs uppercase tracking-[0.4em] text-secondary font-black bg-white/80 inline-block px-4 py-1 border-2 border-black">Blocky Hub Edition</p>
        </div>

        <div className="blocky-card p-10 grass-border">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-black font-black text-[10px] uppercase tracking-widest">Email Node</Label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input 
                    id="email" 
                    type="email" 
                    placeholder="steve@skypass.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-12 h-12 bg-white border-4 border-black focus:outline-none focus:bg-accent/10 text-sm font-bold text-black transition-all"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="pass" className="text-black font-black text-[10px] uppercase tracking-widest">Pass Key</Label>
                  <Link 
                    href="/forgot-password"
                    className="text-[10px] text-secondary hover:underline font-black uppercase tracking-widest"
                  >
                    Forgot?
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
                    className="w-full pl-12 h-12 bg-white border-4 border-black focus:outline-none focus:bg-accent/10 text-sm font-bold text-black transition-all"
                    required
                  />
                </div>
              </div>
            </div>

            <Button 
              type="submit" 
              disabled={loading}
              className="w-full h-14 bg-primary hover:bg-primary/80 text-white border-4 border-black font-headline font-black text-lg uppercase tracking-widest pixel-shadow transition-all active:translate-x-1 active:translate-y-1 active:shadow-none"
            >
              {loading ? <Loader2 className="animate-spin" /> : "Spawn In"}
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t-4 border-black/10" />
              </div>
              <div className="relative flex justify-center text-[8px] uppercase tracking-[0.3em] font-black text-muted-foreground">
                <span className="bg-white px-4">Social Login</span>
              </div>
            </div>

            <div className="border-4 border-black p-1">
              <GoogleSignInButton />
            </div>
          </form>
        </div>

        <div className="text-center space-y-4">
          <p className="text-xs text-black font-black uppercase bg-white/60 p-2 border-2 border-black inline-block">
            New Player?{" "}
            <Link href="/register" className="text-primary hover:underline">Create Character</Link>
          </p>
          <div className="pt-2">
            <Link href="/support" className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] font-black text-secondary hover:text-primary transition-colors">
              <HelpCircle className="w-3 h-3" />
              <span>Need Help? Contact Support</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
