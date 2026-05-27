
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ArrowLeft, Mail, HelpCircle } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function SupportPage() {
  const minecraftImg = PlaceHolderImages.find(img => img.id === 'minecraft-theme');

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
    <div className="min-h-screen minecraft-sky flex flex-col items-center justify-center p-6 selection:bg-primary/30 relative">
      {minecraftImg && (
        <div className="absolute inset-0 opacity-15 pointer-events-none">
          <Image 
            src={minecraftImg.imageUrl} 
            alt="Support Background" 
            fill 
            className="object-cover"
            data-ai-hint={minecraftImg.imageHint}
          />
        </div>
      )}

      <div className="max-w-md w-full space-y-8 relative z-10">
        <div className="text-center space-y-4">
          <Link href="/login" className="inline-flex items-center gap-2 text-secondary font-black text-xs uppercase bg-white border-2 border-black px-4 py-2 hover:bg-accent/10 transition-all">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Menu</span>
          </Link>
          <h1 className="text-5xl font-black font-headline text-white drop-shadow-[4px_4px_0px_rgba(0,0,0,1)] tracking-tighter uppercase">Support Terminal</h1>
        </div>

        <div className="blocky-card grass-border">
          <div className="p-8 pb-4 text-center">
            <div className="mx-auto w-16 h-16 bg-primary/20 border-4 border-black flex items-center justify-center text-primary mb-2 shadow-[4px_4px_0px_rgba(0,0,0,0.1)]">
              <Mail className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black font-headline tracking-tight uppercase">Comm Nodes</h2>
          </div>
          <div className="p-8 pt-0 space-y-6">
            <div className="grid grid-cols-1 gap-4">
              <Link
                href="https://discord.gg/3uUB3FVumH"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center gap-4 p-4 bg-white border-4 border-black hover:bg-accent/10 transition-all pixel-shadow active:translate-x-1 active:translate-y-1 active:shadow-none"
              >
                <div className="w-10 h-10 bg-[#5865F2]/10 border-2 border-black flex items-center justify-center text-[#5865F2]">
                  <DiscordIcon />
                </div>
                <div className="text-left">
                  <p className="text-sm font-black uppercase tracking-tight">Discord Server</p>
                  <p className="text-[10px] text-muted-foreground uppercase font-black">Official Hub</p>
                </div>
              </Link>

              <Link
                href="https://www.youtube.com/@NeverHandBoy"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center gap-4 p-4 bg-white border-4 border-black hover:bg-accent/10 transition-all pixel-shadow active:translate-x-1 active:translate-y-1 active:shadow-none"
              >
                <div className="w-10 h-10 bg-[#FF0000]/10 border-2 border-black flex items-center justify-center text-[#FF0000]">
                  <YoutubeIcon />
                </div>
                <div className="text-left">
                  <p className="text-sm font-black uppercase tracking-tight">YouTube Station</p>
                  <p className="text-[10px] text-muted-foreground uppercase font-black">Latest Briefs</p>
                </div>
              </Link>
            </div>

            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t-4 border-black/10" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase tracking-[0.4em] font-black text-muted-foreground">
                <span className="bg-white px-4">Direct Link</span>
              </div>
            </div>

            <div className="text-center space-y-4">
              <p className="text-[10px] uppercase tracking-[0.2em] font-black text-secondary">Manual Protocol</p>
              <Link 
                href="/support/contact" 
                className="w-full inline-flex items-center justify-center gap-3 h-14 bg-secondary text-white font-headline font-black text-sm rounded-none border-4 border-black pixel-shadow hover:bg-secondary/90 transition-all active:translate-x-1 active:translate-y-1 active:shadow-none"
              >
                <Mail className="w-4 h-4" />
                <span>Open Support Ticket</span>
              </Link>
            </div>
          </div>
        </div>

        <p className="text-center text-[9px] text-black font-black uppercase tracking-[0.3em] bg-white/40 border-2 border-black p-2 inline-block w-full">
          Identity Protocol v1.19.2
        </p>
      </div>
    </div>
  );
}
