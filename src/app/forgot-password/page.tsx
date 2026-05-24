"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, ArrowLeft, Loader2, Search } from "lucide-react";
import Link from "next/link";
import { toast } from "@/hooks/use-toast";
import { sendResetCode } from "@/ai/flows/send-reset-code";
import { useFirestore } from "@/firebase";
import { addDoc, collection, serverTimestamp, query, where, getDocs } from "firebase/firestore";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const db = useFirestore();

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // 1. Check if account exists in the database first
      const q = query(collection(db, "users"), where("email", "==", email));
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        toast({
          variant: "destructive",
          title: "Account missing",
          description: "The account is not registered or missing from our database.",
        });
        setLoading(false);
        return;
      }

      // 2. AI Generates code and dispatches via gmail
      const result = await sendResetCode({ email });
      
      if (!result.success) {
        throw new Error("Dispatch failure");
      }

      // 3. Store for verification
      await addDoc(collection(db, "passwordResets"), {
        email: email,
        code: result.code,
        status: "active",
        createdAt: serverTimestamp()
      });

      toast({
        title: "Code Dispatched",
        description: `Check your inbox. A 5-digit code has been sent.`,
      });

      router.push(`/forgot-password/verify?email=${encodeURIComponent(email)}`);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Dispatch Failure",
        description: "Could not send reset code. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-background flex items-center justify-center px-6">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center space-y-2">
          <Link href="/login" className="flex items-center gap-2 text-muted-foreground hover:text-primary mb-6 w-fit mx-auto transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-xs font-headline uppercase">Return to Login</span>
          </Link>
          <div className="inline-flex p-3 bg-primary/10 rounded-2xl mb-2">
            <Search className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-3xl font-bold font-headline">Reset Password</h1>
          <p className="text-muted-foreground font-body text-sm">Enter your email to receive a 5-digit reset code.</p>
        </div>

        <form onSubmit={handleSendCode} className="glass-morphism p-8 rounded-2xl shadow-2xl space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-muted-foreground font-body text-xs uppercase tracking-widest text-white/70">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="name@email.com" 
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
            {loading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="animate-spin w-4 h-4" />
                <span>Locating Account...</span>
              </div>
            ) : "Send Reset Code"}
          </Button>
        </form>
      </div>
    </div>
  );
}
