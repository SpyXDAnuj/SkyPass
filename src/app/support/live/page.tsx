"use client";

import { useState, useEffect, useRef, Suspense, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useFirestore, useDoc } from "@/firebase";
import { doc, updateDoc, arrayUnion } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  ArrowLeft, 
  Send, 
  Loader2, 
  Cpu, 
  Bot, 
  User, 
  Clock, 
  Wifi,
  ShieldCheck,
  AlertCircle
} from "lucide-react";
import Link from "next/link";
import { handleSupportReply } from "@/ai/flows/handle-support-reply";
import { sendAiReplyEmail } from "@/ai/flows/send-ai-reply-email";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

function LiveSupportContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const router = useRouter();
  const db = useFirestore();
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const [userReply, setUserReply] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const docRef = useMemo(() => {
    if (!db || !id) return null;
    return doc(db, "support_conversations", id);
  }, [db, id]);

  const { data: conversation, loading } = useDoc(docRef);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [conversation?.messages]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (analyzing && countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    } else if (analyzing && countdown === 0) {
      completeAiReply();
    }
    return () => clearTimeout(timer);
  }, [analyzing, countdown]);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userReply.trim() || analyzing || !docRef) return;

    const message = userReply.trim();
    setUserReply("");
    
    try {
      await updateDoc(docRef, {
        messages: arrayUnion({
          role: 'user',
          content: message,
          timestamp: new Date().toISOString()
        })
      });

      setAnalyzing(true);
      setCountdown(60); 
      
    } catch (err) {
      toast({ variant: "destructive", title: "Transmission Failed", description: "Could not send reply to the node." });
    }
  };

  const completeAiReply = async () => {
    if (!conversation || !docRef) return;
    
    try {
      const result = await handleSupportReply({
        userEmail: conversation.email,
        userMessage: conversation.messages[conversation.messages.length - 1].content,
        conversationHistory: conversation.messages
      });

      // 1. Update Firestore
      await updateDoc(docRef, {
        messages: arrayUnion({
          role: 'ai',
          content: result.reply,
          timestamp: new Date().toISOString()
        })
      });

      // 2. Dispatch Follow-up AI Email
      await sendAiReplyEmail({
        email: conversation.email,
        firstName: conversation.firstName || 'Aviator',
        reply: result.reply
      });

    } catch (err) {
      console.error("AI Reply Error:", err);
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-background">
        <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
        <p className="text-[10px] uppercase tracking-[0.4em] font-black text-muted-foreground">Synchronizing Thread...</p>
      </div>
    );
  }

  if (!conversation) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-background text-center p-6">
        <AlertCircle className="w-16 h-16 text-red-500 mb-6" />
        <h1 className="text-3xl font-black font-headline text-white mb-2">Protocol Terminated</h1>
        <p className="text-muted-foreground mb-8">This conversation node is no longer available.</p>
        <Button onClick={() => router.push("/support")} variant="outline">Return to Support Hub</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col selection:bg-primary/30">
      <header className="p-6 border-b border-white/5 glass-morphism sticky top-0 z-50 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/support" className="p-3 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors">
            <ArrowLeft className="w-5 h-5 text-muted-foreground" />
          </Link>
          <div>
            <h1 className="text-xl font-black font-headline text-white leading-none">Live Support Node</h1>
            <p className="text-[10px] uppercase tracking-widest text-primary font-bold mt-1">
              Active Session: {conversation.email}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:flex flex-col items-end">
            <p className="text-[8px] uppercase tracking-[0.2em] text-muted-foreground font-black">Encryption Status</p>
            <p className="text-[10px] text-green-500 font-bold uppercase tracking-widest">AES-256 ACTIVE</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-500">
            <Wifi className="w-5 h-5" />
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-hidden flex flex-col">
        <ScrollArea className="flex-1 p-6 md:p-12">
          <div className="max-w-3xl mx-auto space-y-8">
            {conversation.messages.map((msg: any, idx: number) => (
              <div 
                key={idx} 
                className={cn(
                  "flex gap-4 animate-in fade-in slide-in-from-bottom-2 duration-500",
                  msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-2xl shrink-0 flex items-center justify-center border",
                  msg.role === 'user' ? "bg-white/5 border-white/10 text-white" : "bg-primary/10 border-primary/20 text-primary"
                )}>
                  {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                </div>
                <div className={cn(
                  "max-w-[80%] p-6 rounded-[2rem] space-y-2",
                  msg.role === 'user' ? "bg-white/5 rounded-tr-none border-white/5" : "glass-morphism rounded-tl-none border-primary/20"
                )}>
                  <p className="text-sm font-body text-white/90 leading-relaxed whitespace-pre-wrap">
                    {msg.content}
                  </p>
                  <p className="text-[8px] uppercase tracking-widest text-muted-foreground font-bold pt-2">
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
            
            {analyzing && (
              <div className="flex gap-4 animate-in fade-in duration-300">
                <div className="w-10 h-10 rounded-2xl shrink-0 flex items-center justify-center bg-primary/10 border border-primary/20 text-primary">
                  <Cpu className="w-5 h-5 animate-spin" />
                </div>
                <div className="glass-morphism p-6 rounded-[2rem] rounded-tl-none border-primary/20 space-y-4 max-w-sm">
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary animate-pulse">Analyzing Telemetry...</p>
                  <div className="space-y-1">
                    <p className="text-[9px] text-muted-foreground uppercase tracking-widest">Protocol Response in {countdown}s</p>
                    <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary transition-all duration-1000" 
                        style={{ width: `${(60 - countdown) / 60 * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={scrollRef} className="h-4" />
          </div>
        </ScrollArea>

        <div className="p-6 md:p-12 border-t border-white/5 glass-morphism">
          <form onSubmit={handleSendReply} className="max-w-3xl mx-auto relative group">
            <Input 
              value={userReply}
              onChange={(e) => setUserReply(e.target.value)}
              placeholder={analyzing ? "AI is currently analyzing the sequence..." : "Reply to the AI agent..."}
              disabled={analyzing}
              className="h-16 pl-6 pr-20 bg-black/40 border-white/10 rounded-[2rem] focus:ring-primary focus:border-primary/50 text-white transition-all shadow-2xl"
            />
            <Button 
              type="submit" 
              disabled={!userReply.trim() || analyzing}
              className="absolute right-2 top-1/2 -translate-y-1/2 h-12 w-12 rounded-[1.5rem] bg-primary hover:bg-primary/90 text-white shadow-xl shadow-primary/20 transition-all active:scale-90"
            >
              <Send className="w-5 h-5" />
            </Button>
          </form>
          <div className="max-w-3xl mx-auto flex items-center justify-center gap-6 mt-6 opacity-30">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-3 h-3" />
              <span className="text-[8px] uppercase tracking-widest font-bold">Secure Protocol</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-3 h-3" />
              <span className="text-[8px] uppercase tracking-widest font-bold">Latency: High-Alt</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function LiveSupportPage() {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center bg-background"><Loader2 className="animate-spin text-primary" /></div>}>
      <LiveSupportContent />
    </Suspense>
  );
}