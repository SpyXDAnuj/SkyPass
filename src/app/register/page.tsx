
"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { User, Mail, Lock, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/hooks/use-toast";
import { useAuth, useFirestore } from "@/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp, addDoc, collection } from "firebase/firestore";
import { sendVerificationCode } from "@/ai/flows/send-verification-code";
import Image from "next/image";
import placeholderData from "@/app/lib/placeholder-images.json";

const RESTRICTED_EMAIL = "hakainshgames@gmail.com";

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: ""
  });
  const router = useRouter();
  const auth = useAuth();
  const db = useFirestore();

  const logo = placeholderData.placeholderImages.find(img => img.id === "minecraft-logo");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.email.toLowerCase() === RESTRICTED_EMAIL) {
      toast({
        title: "Security Violation",
        description: "Sorry, but this is personal email of SkyPass",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;

      const userData = {
        uid: user.uid,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        role: "aviator",
        createdAt: serverTimestamp()
      };

      await setDoc(doc(db, "users", user.uid), userData);

      const result = await sendVerificationCode({ email: formData.email });
      
      if (!result.success) {
        throw new Error("Dispatch failure");
      }

      await addDoc(collection(db, "verifications"), {
        email: formData.email,
        code: result.code,
        status: "active",
        createdAt: serverTimestamp()
      });

      toast({
        title: "Registration Success",
        description: "6-digit code sent. Please verify your identity.",
      });
      
      router.push(`/verify-account?email=${encodeURIComponent(formData.email)}`);
    } catch (error: any) {
      toast({
        title: "Registration Failed",
        description: error.message || "Could not create account.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#07090d] flex flex-col items-center justify-center px-6 py-12">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[20%] right-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[150px]" />
      </div>

      <div className="max-w-md w-full space-y-8 relative z-10">
        <div className="text-center space-y-4">
          <div className="inline-flex mb-2 overflow-hidden rounded-2xl ring-2 ring-primary/20">
            {logo && (
              <Image 
                src={logo.imageUrl} 
                alt="SkyPass Logo" 
                width={60} 
                height={60} 
                className="object-cover"
                data-ai-hint={logo.imageHint}
              />
            )}
          </div>
          <Link href="/login" className="flex items-center justify-center gap-2 text-muted-foreground font-black text-[10px] uppercase tracking-widest hover:text-white transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Return to Login</span>
          </Link>
          <h1 className="text-4xl font-black font-headline text-white tracking-tighter">New User</h1>
          <p className="text-[10px] uppercase tracking-[0.4em] text-primary font-bold">Access Node Request</p>
        </div>

        <div className="glass-morphism p-10 rounded-[2.5rem]">
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName" className="text-muted-foreground font-bold text-[10px] uppercase tracking-widest px-1">First Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    id="firstName" 
                    className="pl-10 h-10 bg-black/40 border-white/10 rounded-xl focus:ring-primary text-white" 
                    required 
                    value={formData.firstName}
                    onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName" className="text-muted-foreground font-bold text-[10px] uppercase tracking-widest px-1">Last Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    id="lastName" 
                    className="pl-10 h-10 bg-black/40 border-white/10 rounded-xl focus:ring-primary text-white" 
                    required 
                    value={formData.lastName}
                    onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-muted-foreground font-bold text-[10px] uppercase tracking-widest px-1">Email node</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  id="email" 
                  type="email" 
                  className="pl-10 h-10 bg-black/40 border-white/10 rounded-xl focus:ring-primary text-white" 
                  required 
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-muted-foreground font-bold text-[10px] uppercase tracking-widest px-1">Pass key</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  id="password" 
                  type="password" 
                  className="pl-10 h-10 bg-black/40 border-white/10 rounded-xl focus:ring-primary text-white" 
                  required 
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
              </div>
            </div>

            <Button 
              type="submit" 
              disabled={loading}
              className="w-full h-14 bg-primary hover:bg-primary/90 text-white font-headline font-black text-sm uppercase tracking-widest rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-95 mt-4"
            >
              {loading ? <Loader2 className="animate-spin" /> : "Register"}
            </Button>
          </form>
        </div>

        <p className="text-center text-[9px] text-muted-foreground uppercase tracking-[0.3em] font-black">
          Identity Verification Protocol v2.5.0
        </p>
      </div>
    </div>
  );
}
