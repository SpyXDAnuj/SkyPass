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
import { ArrowLeft, Loader2, Send } from "lucide-react";
import Link from "next/link";
import { toast } from "@/hooks/use-toast";
import { sendSupportEmail } from "@/ai/flows/send-support-email";
import { useRouter } from "next/navigation";

export default function ContactSupportPage() {
  const [loading, setLoading] = useState(false);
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
      const result = await sendSupportEmail(formData);
      
      if (!result.success) throw new Error(result.message);

      toast({
        title: "Message Dispatched",
        description: "Your report has been sent to SkyPass Support.",
      });
      router.push("/support");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Link Failure",
        description: error.message || "Could not reach SkyPass Support.",
      });
    } finally {
      setLoading(false);
    }
  };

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

        <form onSubmit={handleSubmit} className="glass-morphism p-8 rounded-[2rem] shadow-2xl space-y-6">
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
              placeholder="name@email.com"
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
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="desc" className="text-[10px] uppercase tracking-widest text-muted-foreground">Technical Description</Label>
            <Textarea 
              id="desc" 
              placeholder="Describe the anomaly..."
              className="min-h-[100px] bg-black/20 border-white/10 focus:ring-primary rounded-xl"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <Button 
            type="submit" 
            disabled={loading}
            className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-headline rounded-2xl shadow-lg transition-all"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="animate-spin w-4 h-4" />
                <span>Establishing Link...</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4" />
                <span>Sent the Support</span>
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
