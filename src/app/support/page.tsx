"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ArrowLeft, Mail, MessageSquare, Terminal, Loader2 } from "lucide-react";
import Link from "next/link";
import { toast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { useFirestore, useCollection } from "@/firebase";
import { collection, query, where, orderBy, limit } from "firebase/firestore";
import { useState, useMemo } from "react";

export default function SupportPage() {
  const router = useRouter();
  const db = useFirestore();
  const [emailForSearch, setEmailForSearch] = useState("");
  const [searching, setSearching] = useState(false);

  const handleNotAvailable = (service: string) => {
    toast({
      variant: "destructive",
      title: "Service Offline",
      description: `${service} communication channel is not available at this time.`,
    });
  };

  const handleLocateConversation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailForSearch.trim()) return;
    
    setSearching(true);
    try {
      // Find recent conversation for this email
      const q = query(
        collection(db, "support_conversations"),
        where("email", "==", emailForSearch.trim()),
        limit(1)
      );
      
      const res = await (await import("firebase/firestore")).getDocs(q);
      if (res.empty) {
        toast({ variant: "destructive", title: "No Record Found", description: "No active support nodes found for this email." });
      } else {
        router.push(`/support/live?id=${res.docs[0].id}`);
      }
    } catch (err) {
      toast({ variant: "destructive", title: "Protocol Error", description: "Failed to query the conversation database." });
    } finally {
      setSearching(false);
    }
  };

  const DiscordIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.125-.094.252-.192.37-.29a.074.074 0 0 1 .077-.01c3.927 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.196.373.29a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.874.89.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.182 0-2.156-1.085-2.156-2.419 0-1.333.955-2.419 2.156-2.419 1.21 0 2.176 1.096 2.156 2.419 0 1.334-.945 2.419-2.156 2.419zm7.974 0c-1.182 0-2.156-1.085-2.156-2.419 0-1.333.955-2.419 2.156-2.419 1.21 0 2.176 1.096 2.156 2.419 0 1.334-.946 2.419-2.156 2.419z"/>
    </svg>
  );

  const YoutubeIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
    </svg>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 selection:bg-primary/30">
      <div className="max-w-md w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="text-center space-y-4">
          <Link href="/login" className="flex items-center gap-2 text-muted-foreground hover:text-primary mb-6 w-fit mx-auto transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span className="text-xs font-headline uppercase tracking-widest">Back to Login</span>
          </Link>
          <h1 className="text-4xl font-bold font-headline tracking-tighter text-white">Support Terminal</h1>
          <p className="text-muted-foreground font-body text-sm">Select a communication protocol to reach our agents.</p>
        </div>

        <Card className="glass-morphism border-white/10 rounded-[2rem] shadow-2xl overflow-hidden">
          <CardHeader className="p-8 pb-4 text-center">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-2">
              <Mail className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-black font-headline tracking-tight">Direct Channels</h2>
          </CardHeader>
          <CardContent className="p-8 pt-0 space-y-6">
            <div className="grid grid-cols-1 gap-4">
              <button
                onClick={() => handleNotAvailable("Discord")}
                className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#5865F2]/20 flex items-center justify-center text-[#5865F2] group-hover:scale-110 transition-transform">
                  <DiscordIcon />
                </div>
                <div className="text-left">
                  <p className="text-sm font-black font-headline uppercase tracking-tight">Discord</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Community Hub</p>
                </div>
              </button>

              <button
                onClick={() => handleNotAvailable("YouTube")}
                className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#FF0000]/20 flex items-center justify-center text-[#FF0000] group-hover:scale-110 transition-transform">
                  <YoutubeIcon />
                </div>
                <div className="text-left">
                  <p className="text-sm font-black font-headline uppercase tracking-tight">YouTube</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Video Briefings</p>
                </div>
              </button>

              <div className="pt-4 border-t border-white/5">
                <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-bold mb-4 text-center">Live AI Support Thread</p>
                <form onSubmit={handleLocateConversation} className="relative">
                  <input 
                    type="email" 
                    placeholder="Enter your email to resume..."
                    value={emailForSearch}
                    onChange={(e) => setEmailForSearch(e.target.value)}
                    className="w-full h-12 bg-black/20 border border-white/10 rounded-xl px-4 text-xs focus:ring-primary focus:outline-none transition-all"
                  />
                  <button 
                    disabled={searching}
                    type="submit" 
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-primary hover:text-white transition-colors"
                  >
                    {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Terminal className="w-4 h-4" />}
                  </button>
                </form>
              </div>
            </div>

            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-white/5" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase tracking-[0.4em] font-black">
                <span className="bg-[#14171A] px-4 text-muted-foreground">OR</span>
              </div>
            </div>

            <div className="text-center space-y-2">
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-bold">Standard Protocol</p>
              <Link 
                href="/support/contact" 
                className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors font-headline font-bold text-sm underline underline-offset-4"
              >
                Contact using email
              </Link>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-[9px] text-muted-foreground uppercase tracking-[0.3em] font-black">
          Encryption Level: High-Altitude AES-256
        </p>
      </div>
    </div>
  );
}
