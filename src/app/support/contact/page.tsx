"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Loader2, Send, Cpu, ShieldCheck, Zap, AlertTriangle, CheckCircle2, MessageSquare } from "lucide-react";
import Link from "next/link";
import { toast } from "@/hooks/use-toast";
import { sendSupportEmail } from "@/ai/flows/send-support-email";
import { automatedSupportFix, type AutomatedSupportFixOutput } from "@/ai/flows/automated-support-fix";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useFirestore } from "@/firebase";
import { collection, addDoc } from "firebase/firestore";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function ContactSupportPage() {
  const [loading, setLoading] = useState(false);
  const [fixing, setFixing] = useState(false);
  const [fixResult, setFixResult] = useState<AutomatedSupportFixOutput | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successId, setSuccessId] = useState<string | null>(null);
  const db = useFirestore();
  
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    supportType: "" as any,
    description: ""
  });
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.supportType) {
      toast({ variant: "destructive", title: "Missing Information", description: "Please select a support type." });
      return;
    }

    setLoading(true);
    try {
      const emailResult = await sendSupportEmail(formData);
      
      if (formData.supportType === 'ask-question') {
        const supportData = {
          email: formData.email,
          firstName: formData.firstName,
          lastName: formData.lastName,
          subject: `SkyPass Inquiry: ${formData.firstName}`,
          status: 'open',
          createdAt: new Date().toISOString(),
          messages: [
            { role: 'user', content: formData.description, timestamp: new Date().toISOString() },
            { role: 'ai', content: emailResult.aiGeneratedResponse, timestamp: new Date().toISOString() }
          ]
        };

        const colRef = collection(db, "support_conversations");
        addDoc(colRef, supportData)
          .then((docRef) => {
            setSuccessId(docRef.id);
            setIsSuccess(true);
            toast({
              title: "Inquiry Dispatched",
              description: "Check your email for an easy-to-understand response from SkyPass AI.",
            });
            setLoading(false);
          })
          .catch(async () => {
            const permissionError = new FirestorePermissionError({
              path: colRef.path,
              operation: 'create',
              requestResourceData: supportData,
            });
            errorEmitter.emit('permission-error', permissionError);
            setLoading(false);
          });
      } else {
        setFixing(true);
        const result = await automatedSupportFix({
          supportType: formData.supportType,
          description: formData.description,
          isDashboardOnline: true 
        });
        setFixResult(result);
        setLoading(false);
        setTimeout(() => setFixing(false), 2000);
      }
      
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Link Failure",
        description: "Could not reach SkyPass Support node. System offline.",
      });
      setLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full space-y-8 text-center animate-in fade-in zoom-in duration-500">
          <div className="inline-flex p-6 bg-green-500/10 rounded-full text-green-500 mb-4 ring-1 ring-green-500/20">
            <CheckCircle2 className="w-16 h-16" />
          </div>
          <h1 className="text-4xl font-black font-headline tracking-tighter text-white">Message Dispatched</h1>
          <p className="text-muted-foreground font-body text-sm leading-relaxed">
            SkyPass AI has analyzed your inquiry and sent an easy-to-understand explanation to <span className="text-white font-bold">{formData.email}</span>.
          </p>
          <div className="pt-8 flex flex-col gap-4">
            <Button onClick={() => router.push(`/support/live?id=${successId}`)} className="w-full h-14 bg-primary text-white font-headline rounded-2xl shadow-xl shadow-primary/20">
              Open Reply Terminal
            </Button>
            <Button variant="ghost" onClick={() => router.push("/support")} className="w-full h-12 text-muted-foreground font-headline rounded-2xl">
              Return to Support Hub
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (fixResult) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 selection:bg-primary/30">
        <div className="max-w-2xl w-full space-y-8 animate-in fade-in zoom-in duration-700">
          <div className="text-center space-y-4">
            <div className={cn(
              "inline-flex p-4 rounded-full mb-2",
              fixResult.resolutionStatus === 'manual-intervention-required' ? "bg-amber-500/10 text-amber-500" : "bg-green-500/10 text-green-500"
            )}>
              {fixResult.resolutionStatus === 'resolved' ? <CheckCircle2 className="w-12 h-12" /> : <AlertTriangle className="w-12 h-12" />}
            </div>
            <h1 className="text-4xl font-black font-headline tracking-tighter text-white">Diagnostic Summary</h1>
            <p className="text-muted-foreground uppercase tracking-widest text-[10px] font-bold">Status: {fixResult.resolutionStatus}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-morphism p-6 rounded-[2rem] border-white/5 space-y-4">
              <h3 className="text-xs uppercase font-black tracking-widest text-primary flex items-center gap-2">
                <Cpu className="w-4 h-4" /> Telemetry Log
              </h3>
              <ul className="space-y-2">
                {fixResult.diagnostics.map((d, i) => (
                  <li key={i} className="text-[11px] text-muted-foreground border-l border-white/10 pl-3 py-1 font-mono">
                    {d}
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-morphism p-6 rounded-[2rem] border-white/5 space-y-4">
              <h3 className="text-xs uppercase font-black tracking-widest text-accent flex items-center gap-2">
                <Zap className="w-4 h-4" /> Commands Run
              </h3>
              <ul className="space-y-2">
                {fixResult.commandsRun.map((c, i) => (
                  <li key={i} className="text-[11px] text-accent/80 font-mono bg-white/5 px-2 py-1 rounded">
                    {'>'} {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="glass-morphism p-8 rounded-[2rem] border-white/5 text-center">
            <p className="text-sm font-body text-white leading-relaxed mb-8 italic">
              "{fixResult.summary}"
            </p>
            <Button 
              onClick={() => router.push("/studio")}
              className="w-full h-14 bg-primary text-white font-headline font-black rounded-2xl shadow-xl shadow-primary/20"
            >
              Enter Terminal
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 selection:bg-primary/30">
      <div className="max-w-md w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="text-center space-y-4">
          <Link href="/support" className="flex items-center gap-2 text-muted-foreground hover:text-primary mb-6 w-fit mx-auto transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-xs font-headline uppercase tracking-widest">Back to Support</span>
          </Link>
          <h1 className="text-4xl font-bold font-headline tracking-tighter text-white">Contact Terminal</h1>
          <p className="text-muted-foreground font-body text-sm">Initialize a secure link with SkyPass support.</p>
        </div>

        <form onSubmit={handleSubmit} className="glass-morphism p-8 rounded-[2rem] shadow-2xl space-y-6 relative overflow-hidden">
          {fixing && (
            <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center text-center p-8 animate-in fade-in duration-300">
              <div className="relative mb-6">
                <Loader2 className="w-20 h-20 text-primary animate-spin" />
                <ShieldCheck className="absolute inset-0 m-auto w-8 h-8 text-primary/40" />
              </div>
              <p className="text-primary font-black uppercase tracking-[0.4em] text-xs animate-pulse">Running Diagnostic Protocols</p>
              <p className="text-muted-foreground text-[10px] mt-2 uppercase tracking-widest">AI Agent is analyzing terminal telemetry...</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName" className="text-[10px] uppercase tracking-widest text-muted-foreground">First Name</Label>
              <Input 
                id="firstName" 
                className="h-10 bg-black/20 border-white/10 focus:ring-primary rounded-xl" 
                required 
                value={formData.firstName}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName" className="text-[10px] uppercase tracking-widest text-muted-foreground">Last Name</Label>
              <Input 
                id="lastName" 
                className="h-10 bg-black/20 border-white/10 focus:ring-primary rounded-xl" 
                required 
                value={formData.lastName}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-[10px] uppercase tracking-widest text-muted-foreground">Email Box</Label>
            <Input 
              id="email" 
              type="email" 
              placeholder="user@skypass.com"
              className="h-10 bg-black/20 border-white/10 focus:ring-primary rounded-xl" 
              required 
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] uppercase tracking-widest text-muted-foreground">Support Type</Label>
            <Select onValueChange={(val) => setFormData({...formData, supportType: val as any})}>
              <SelectTrigger className="h-10 bg-black/20 border-white/10 focus:ring-primary rounded-xl">
                <SelectValue placeholder="Select Issue" />
              </SelectTrigger>
              <SelectContent className="glass-morphism border-white/10 rounded-xl">
                <SelectItem value="bug">Bug</SelectItem>
                <SelectItem value="glitch">Glitch</SelectItem>
                <SelectItem value="login-problem">Login Problem</SelectItem>
                <SelectItem value="weather-problem">Weather Problem</SelectItem>
                <SelectItem value="ask-question">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-3 h-3 text-primary" />
                    <span>Ask Question</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="desc" className="text-[10px] uppercase tracking-widest text-muted-foreground">Technical Description</Label>
            <Textarea 
              id="desc" 
              placeholder="Describe the problem or your question"
              className="min-h-[100px] bg-black/20 border-white/10 focus:ring-primary rounded-xl"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <Button 
            type="submit" 
            disabled={loading || fixing}
            className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-headline font-black rounded-2xl shadow-lg transition-all"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="animate-spin w-4 h-4" />
                <span>Establishing Link...</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4" />
                <span>Initialize AI Repair</span>
              </div>
            )}
          </Button>
        </form>

        <p className="text-center text-[9px] text-muted-foreground uppercase tracking-[0.3em] font-black">
          Communication via SkyPass Support Node
        </p>
      </div>
    </div>
  );
}
