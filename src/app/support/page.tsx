
"use client";

import { Button } from "@/components/ui/button";
import { ArrowLeft, Mail, MessageSquare, ExternalLink, ShieldCheck } from "lucide-react";
import Link from "next/link";

export default function SupportPage() {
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
    <div className="min-h-screen bg-[#07090d] flex flex-col items-center justify-center p-6 selection:bg-primary/30 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute bottom-0 left-0 w-full h-[60%] bg-gradient-to-t from-primary/10 to-transparent" />
        <div className="absolute top-[10%] left-[10%] w-[30%] h-[30%] bg-accent/5 rounded-full blur-[100px]" />
      </div>

      <div className="max-w-md w-full space-y-8 relative z-10">
        <div className="text-center space-y-4">
          <Link href="/login" className="inline-flex items-center gap-2 text-muted-foreground font-black text-[10px] uppercase tracking-widest hover:text-white transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Title Screen</span>
          </Link>
          <h1 className="text-5xl font-black font-headline text-white tracking-tighter">Support Terminal</h1>
          <p className="text-[10px] uppercase tracking-[0.4em] text-primary font-bold">Secure Communication Node</p>
        </div>

        <div className="glass-morphism p-1 rounded-[2.5rem] overflow-hidden">
          <div className="p-8 space-y-6 bg-black/40 rounded-[2.4rem]">
            <div className="space-y-3">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground px-2">External Briefing Hubs</h3>
              <div className="grid grid-cols-1 gap-3">
                <Link
                  href="https://discord.gg/3uUB3FVumH"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between p-5 bg-white/5 border border-white/5 hover:border-primary/40 rounded-2xl transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-[#5865F2]/20 rounded-xl flex items-center justify-center text-[#5865F2] ring-1 ring-[#5865F2]/30">
                      <DiscordIcon />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-bold text-white">Discord Node</p>
                      <p className="text-[9px] text-muted-foreground uppercase font-black">Official Community Hub</p>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </Link>

                <Link
                  href="https://www.youtube.com/@NeverHandBoy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between p-5 bg-white/5 border border-white/5 hover:border-primary/40 rounded-2xl transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-[#FF0000]/20 rounded-xl flex items-center justify-center text-[#FF0000] ring-1 ring-[#FF0000]/30">
                      <YoutubeIcon />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-bold text-white">YouTube Station</p>
                      <p className="text-[9px] text-muted-foreground uppercase font-black">Satellite Video Feed</p>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </Link>
              </div>
            </div>

            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-white/10" />
              </div>
              <div className="relative flex justify-center text-[8px] uppercase tracking-[0.3em] font-black text-muted-foreground">
                <span className="bg-[#121418] px-4 rounded-full border border-white/5 py-1">Direct Terminal Link</span>
              </div>
            </div>

            <div className="space-y-4">
              <Link 
                href="/support/contact" 
                className="w-full inline-flex items-center justify-center gap-3 h-14 bg-primary text-white font-headline font-black text-sm uppercase tracking-widest rounded-2xl shadow-xl shadow-primary/20 hover:bg-primary/90 transition-all active:scale-95"
              >
                <Mail className="w-4 h-4" />
                <span>Initialize Support Ticket</span>
              </Link>
              
              <div className="flex items-center justify-center gap-6 pt-2 opacity-50">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-3 h-3 text-primary" />
                  <span className="text-[8px] uppercase tracking-widest font-black">Secure Link</span>
                </div>
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-3 h-3 text-primary" />
                  <span className="text-[8px] uppercase tracking-widest font-black">AI Analysis Ready</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="text-center text-[8px] text-muted-foreground uppercase tracking-[0.4em] font-black pt-4">
          Atmospheric Communications v1.19.2
        </p>
      </div>
    </div>
  );
}
