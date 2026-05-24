
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, ArrowLeft, Loader2, Sparkles } from "lucide-react";
import Link from "next/link";
import { toast } from "@/hooks/use-toast";
import { sendResetCode } from "@/ai/flows/send-reset-code";
import { useFirestore } from "@/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const db = useFirestore();

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await sendResetCode({ email });
      
      // Store the active code in Firestore for verification
      await addDoc(collection(db, "passwordResets"), {
        email: email,
        code: result.code,
        status: "active",
        createdAt: serverTimestamp()
      });

      toast({
        title: "Code Dispatched",
        description: `AI has sent a 5-digit code to ${email} via hakainshgames@gmail.com`,
      });

      // Pass email to the next page via query param
      router.push(`/forgot-password/verify?email=${encodeURIComponent(email)}`);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Communication Failure",
        description: "AI could not locate your credentials.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-background flex items-center justify-center px-6">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center space-y-2">
          <Link href="/login" className="flex items-center gap-2 text-muted-foreground hover:text-accent mb-6 w-fit mx-auto transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-xs font-headline uppercase">Return to Login</span>
          </Link>
          <div className="inline-flex p-3 bg-primary/10 rounded-2xl mb-2">
            <Sparkles className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-3xl font-bold font-headline">Locate Account</h1>
          <p className="text-muted-foreground font-body text-sm">AI will transmit your access code</p>
        </div>

        <form onSubmit={handleSendCode} className="glass-morphism p-8 rounded-2xl shadow-2xl space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-muted-foreground font-body text-xs uppercase tracking-widest">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="operator@skypass.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-12 bg-background/50 border-border focus:ring-primary"
                  required
                />
              </div>
            </div>
          </div>

          <Button 
            type="submit" 
            disabled={loading}
            className="w-full h-12 bg-primary text-white font-headline rounded-xl"
          >
            {loading ? <Loader2 className="animate-spin w-4 h-4" /> : "Locate & Send Code"}
          </Button>
        </form>
      </div>
    </div>
  );
}
