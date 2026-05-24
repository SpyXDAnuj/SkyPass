
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Manual login requirement: always route to login on entry
    router.push("/login");
  }, [router]);

  return (
    <div className="h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto" />
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-bold">Synchronizing Terminal...</p>
      </div>
    </div>
  );
}
