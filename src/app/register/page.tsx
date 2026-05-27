
"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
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
import { PlaceHolderImages } from "@/lib/placeholder-images";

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

  const minecraftImg = PlaceHolderImages.find(img => img.id === 'minecraft-theme');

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
    <div className="relative min-h-screen minecraft-sky flex flex-col items-center justify-center px-6 py-12">
      {minecraftImg && (
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <Image 
            src={minecraftImg.imageUrl} 
            alt="Minecraft Theme" 
            fill 
            className="object-cover"
            data-ai-hint={minecraftImg.imageHint}
          />
        </div>
      )}

      <div className="max-w-md w-full space-y-8 relative z-10">
        <div className="text-center space-y-4">
          <Link href="/login" className="inline-flex items-center gap-2 text-secondary font-black text-xs uppercase bg-white border-2 border-black px-4 py-2 hover:bg-accent/10 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Title</span>
          </Link>
          <h1 className="text-5xl font-black font-headline text-white drop-shadow-[4px_4px_0px_rgba(0,0,0,1)] tracking-tighter">New Character</h1>
        </div>

        <div className="blocky-card p-10 grass-border">
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName" className="text-black font-black text-[10px] uppercase">First Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input 
                    id="firstName" 
                    className="w-full pl-10 h-10 bg-white border-4 border-black focus:outline-none focus:bg-accent/10 text-sm font-bold text-black" 
                    required 
                    value={formData.firstName}
                    onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName" className="text-black font-black text-[10px] uppercase">Last Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input 
                    id="lastName" 
                    className="w-full pl-10 h-10 bg-white border-4 border-black focus:outline-none focus:bg-accent/10 text-sm font-bold text-black" 
                    required 
                    value={formData.lastName}
                    onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-black font-black text-[10px] uppercase">Email node</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input 
                  id="email" 
                  type="email" 
                  className="w-full pl-10 h-10 bg-white border-4 border-black focus:outline-none focus:bg-accent/10 text-sm font-bold text-black" 
                  required 
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-black font-black text-[10px] uppercase">Pass key</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input 
                  id="password" 
                  type="password" 
                  className="w-full pl-10 h-10 bg-white border-4 border-black focus:outline-none focus:bg-accent/10 text-sm font-bold text-black" 
                  required 
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
              </div>
            </div>

            <Button 
              type="submit" 
              disabled={loading}
              className="w-full h-14 bg-primary hover:bg-primary/80 text-white border-4 border-black font-headline font-black text-lg uppercase pixel-shadow transition-all active:translate-x-1 active:translate-y-1 active:shadow-none"
            >
              {loading ? <Loader2 className="animate-spin" /> : "Register Player"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
