
"use client";

import { useUser, useFirestore, useCollection } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { 
  Users, 
  ShieldAlert, 
  ArrowLeft, 
  Search, 
  Ban, 
  Copy, 
  Check, 
  Loader2, 
  Globe,
  Database,
  Terminal,
  Activity
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { collection, query, setDoc, doc, serverTimestamp } from "firebase/firestore";
import { toast } from "@/hooks/use-toast";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

const ADMIN_EMAIL = "anujkapadi909@gmail.com";

export default function AdminPage() {
  const { user, loading: authLoading } = useUser();
  const router = useRouter();
  const db = useFirestore();

  const [search, setSearch] = useState("");
  const [isBanModalOpen, setIsBanModalOpen] = useState(false);
  const [ipToBan, setIpToBan] = useState("");
  const [isBanning, setIsBanning] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const { data: users, loading: usersLoading, error: usersError } = useCollection(
    query(collection(db, "users"))
  );

  useEffect(() => {
    if (!authLoading && (!user || user.email !== ADMIN_EMAIL)) {
      router.push("/studio");
    }
  }, [user, authLoading, router]);

  const handleCopy = (ip: string) => {
    navigator.clipboard.writeText(ip);
    setCopiedId(ip);
    toast({ title: "Sequence Copied", description: `Network Access Key saved to clipboard.` });
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleBanIp = async () => {
    if (!ipToBan || isBanning) return;
    setIsBanning(true);
    try {
      const banId = ipToBan.replace(/\./g, "_");
      await setDoc(doc(db, "banned_ips", banId), {
        ip: ipToBan,
        bannedAt: serverTimestamp(),
        reason: "Administrative protocol enforcement"
      });
      toast({ title: "Terminal Terminated", description: `${ipToBan} has been blacklisted.` });
      setIsBanModalOpen(false);
      setIpToBan("");
    } catch (e) {
      toast({ variant: "destructive", title: "Protocol Failure", description: "Could not enforce IP ban." });
    } finally {
      setIsBanning(false);
    }
  };

  const filteredUsers = users?.filter(u => 
    u.email?.toLowerCase().includes(search.toLowerCase()) || 
    u.location?.lastIp?.includes(search) ||
    u.firstName?.toLowerCase().includes(search.toLowerCase())
  ) || [];

  if (authLoading || usersLoading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-background">
        <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
        <p className="text-[10px] uppercase tracking-[0.4em] font-black text-primary">Accessing Root Database...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-6 lg:p-12 selection:bg-primary/20">
      <div className="max-w-6xl mx-auto space-y-12">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-4">
            <Link href="/studio" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors group">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span className="text-[10px] uppercase tracking-widest font-black">Back to Hub</span>
            </Link>
            <h1 className="text-6xl font-black font-headline tracking-tighter text-white">Security Terminal</h1>
            <p className="text-muted-foreground max-w-xl">
              Exclusive Developer Access for <span className="text-primary font-bold">{ADMIN_EMAIL}</span>. Monitoring all atmospheric link points and Network Access Keys.
            </p>
          </div>
          <div className="flex gap-4">
            <Card className="glass-morphism border-primary/20 bg-primary/5 p-6 rounded-[2rem] text-center min-w-[180px]">
              <p className="text-[10px] uppercase tracking-[0.3em] text-primary font-black mb-1">Total Members</p>
              <p className="text-5xl font-black font-headline tracking-tighter">{users?.length || 0}</p>
            </Card>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <aside className="lg:col-span-1 space-y-6">
            <Button 
              onClick={() => setIsBanModalOpen(true)}
              className="w-full h-16 bg-red-500 hover:bg-red-600 text-white font-headline font-black rounded-3xl shadow-lg shadow-red-500/20 flex items-center justify-center gap-3 text-lg transition-all"
            >
              <Ban className="w-6 h-6" />
              IP BAN PROTOCOL
            </Button>
            
            <Card className="glass-morphism border-white/5 rounded-[2.5rem] p-8 space-y-6">
              <div className="flex items-center gap-3 text-muted-foreground">
                <Terminal className="w-5 h-5" />
                <span className="text-xs font-black uppercase tracking-widest">Network Info</span>
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                  <p className="text-[9px] uppercase tracking-widest text-muted-foreground mb-1">Database Sync</p>
                  <p className="text-sm font-bold text-green-400 flex items-center gap-2">
                    <Database className="w-3 h-3" />
                    LIVE TELEMETRY
                  </p>
                </div>
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                  <p className="text-[9px] uppercase tracking-widest text-muted-foreground mb-1">Access Level</p>
                  <p className="text-sm font-bold text-primary flex items-center gap-2">
                    <Globe className="w-3 h-3" />
                    DEVELOPER ROOT
                  </p>
                </div>
              </div>
            </Card>
          </aside>

          <div className="lg:col-span-3 space-y-8">
            <div className="relative">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input 
                placeholder="Search via Email or Access Key (IP)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-14 h-16 bg-black/40 border-white/10 rounded-[2rem] glass-morphism focus:ring-primary text-lg"
              />
            </div>

            <div className="grid gap-4">
              {filteredUsers.length > 0 ? filteredUsers.map((u: any) => (
                <Card key={u.uid} className="glass-morphism border-white/5 hover:border-primary/20 transition-all rounded-[2rem] p-6 group">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                      <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 text-primary">
                        <Activity className="w-7 h-7" />
                      </div>
                      <div>
                        <h4 className="text-lg font-black font-headline tracking-tight">{u.firstName} {u.lastName}</h4>
                        <p className="text-sm text-muted-foreground">{u.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-[9px] uppercase tracking-[0.3em] text-muted-foreground font-black mb-1">Network Access Key</p>
                        <div className="flex items-center gap-3">
                          <code className="bg-black/40 px-3 py-1.5 rounded-xl border border-white/10 text-primary font-mono text-sm">
                            {u.location?.lastIp || "NOT LINKED"}
                          </code>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleCopy(u.location?.lastIp || "")}
                            className="w-10 h-10 rounded-xl hover:bg-primary/20 hover:text-primary transition-all"
                            disabled={!u.location?.lastIp}
                          >
                            {copiedId === u.location?.lastIp ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              )) : (
                <div className="p-20 text-center glass-morphism border-white/5 rounded-[3rem] border-dashed border-2">
                  <p className="text-muted-foreground font-body italic">No active telemetry found for current search parameters.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Dialog open={isBanModalOpen} onOpenChange={setIsBanModalOpen}>
        <DialogContent className="glass-morphism border-red-500/20 rounded-[2.5rem] shadow-2xl max-w-sm">
          <DialogHeader className="text-center space-y-4 pt-6">
            <div className="mx-auto w-20 h-20 bg-red-500/10 rounded-3xl flex items-center justify-center text-red-500 border border-red-500/20">
               <ShieldAlert className="w-10 h-10" />
            </div>
            <DialogTitle className="text-3xl font-black font-headline tracking-tighter text-white uppercase">Ban Sequence</DialogTitle>
            <p className="text-muted-foreground font-body text-sm leading-relaxed px-4">
              Enter the target Network Access Key to terminate its link to the SkyPass atmospheric hub.
            </p>
          </DialogHeader>
          <div className="p-6 pt-2">
            <Input 
              placeholder="Paste Access Key (IP) here..."
              value={ipToBan}
              onChange={(e) => setIpToBan(e.target.value)}
              className="h-14 bg-black/40 border-white/10 text-center font-mono text-xl tracking-widest focus:ring-red-500 rounded-2xl"
              disabled={isBanning}
            />
          </div>
          <DialogFooter className="mt-4 flex-row gap-3 px-6 pb-6">
            <Button 
              onClick={() => setIsBanModalOpen(false)}
              variant="ghost"
              className="flex-1 h-12 bg-white/5 hover:bg-white/10 text-white font-headline rounded-2xl border border-white/5 transition-all"
              disabled={isBanning}
            >
              Abort
            </Button>
            <Button 
              onClick={handleBanIp}
              disabled={!ipToBan || isBanning}
              className="flex-1 h-12 bg-red-500 hover:bg-red-600 text-white font-headline rounded-2xl shadow-lg shadow-red-500/20 transition-all"
            >
              {isBanning ? <Loader2 className="animate-spin w-4 h-4" /> : "EXECUTE BAN"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
