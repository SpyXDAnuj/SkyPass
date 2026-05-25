
'use client';

import { useEffect, useState } from 'react';
import { useFirestore, useCollection } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Loader2, ShieldAlert } from 'lucide-react';

export function IPGuard({ children }: { children: React.ReactNode }) {
  const [currentIp, setCurrentIp] = useState<string | null>(null);
  const [isBanned, setIsBanned] = useState(false);
  const [checking, setChecking] = useState(true);
  const db = useFirestore();

  useEffect(() => {
    async function getIp() {
      try {
        const response = await fetch('https://ipapi.co/json/');
        const data = await response.json();
        setCurrentIp(data.ip);
      } catch (e) {
        console.warn('IP check skipped');
        setChecking(false);
      }
    }
    getIp();
  }, []);

  const bannedQuery = currentIp 
    ? query(collection(db, 'banned_ips'), where('ip', '==', currentIp))
    : null;

  const { data: banData, loading } = useCollection(bannedQuery);

  useEffect(() => {
    if (!loading && currentIp) {
      if (banData && banData.length > 0) {
        setIsBanned(true);
      }
      setChecking(false);
    }
  }, [banData, loading, currentIp]);

  if (checking || loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-bold">Verifying Connection Integrity...</p>
      </div>
    );
  }

  if (isBanned) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-background p-6">
        <div className="text-center space-y-6 max-w-md animate-in fade-in zoom-in duration-700">
          <div className="inline-flex p-6 bg-red-500/10 rounded-full text-red-500 mb-4 ring-1 ring-red-500/20">
            <ShieldAlert className="w-16 h-16" />
          </div>
          <h1 className="text-4xl font-black font-headline tracking-tighter text-white">Access Terminated</h1>
          <p className="text-muted-foreground font-body text-sm leading-relaxed">
            Your network access key <span className="text-white font-mono font-bold bg-white/5 px-2 py-0.5 rounded">{currentIp}</span> has been globally blacklisted by SkyPass Security. 
          </p>
          <div className="pt-8 border-t border-white/5">
            <p className="text-[10px] uppercase tracking-[0.4em] font-black text-red-500">Security Violation Detected</p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
