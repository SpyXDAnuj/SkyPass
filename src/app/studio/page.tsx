
"use client";

import { useUser, useFirestore, useDoc } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { 
  Cloud, 
  Wind, 
  Thermometer, 
  Droplets, 
  Activity,
  LogOut,
  LayoutDashboard,
  Radio,
  Shield,
  MapPin,
  Calendar,
  Zap,
  RefreshCw
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { doc } from "firebase/firestore";

export default function StudioPage() {
  const { user, loading: authLoading } = useUser();
  const router = useRouter();
  const db = useFirestore();

  const userDocRef = useMemo(() => {
    if (!db || !user) return null;
    return doc(db, "users", user.uid);
  }, [db, user]);

  const { data: userData, loading: userLoading } = useDoc(userDocRef);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
    if (!userLoading && userData && !userData.location) {
      router.push("/setup");
    }
  }, [user, authLoading, userLoading, userData, router]);

  const forecast = [
    { day: "Mon", temp: 24, condition: "Sunny", emoji: "☀️" },
    { day: "Tue", temp: 19, condition: "Clouds", emoji: "☁️" },
    { day: "Wed", temp: 17, condition: "Rain", emoji: "⛈️" },
    { day: "Thu", temp: 22, condition: "Clouds", emoji: "☁️" },
    { day: "Fri", temp: 26, condition: "Sunny", emoji: "☀️" },
    { day: "Sat", temp: 21, condition: "Rain", emoji: "⛈️" },
    { day: "Sun", temp: 25, condition: "Sunny", emoji: "☀️" },
  ];

  if (authLoading || userLoading) return (
    <div className="h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <RefreshCw className="w-10 h-10 text-primary animate-spin" />
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Syncing Terminal...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card/40 hidden md:flex flex-col p-6">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/30">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <span className="font-headline font-bold text-xl tracking-tight">SkyPass</span>
        </div>

        <nav className="flex-1 space-y-2">
          <Button variant="ghost" className="w-full justify-start gap-3 bg-primary/10 text-primary border border-primary/20">
            <LayoutDashboard className="w-4 h-4" />
            Studio Dashboard
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground hover:bg-secondary/50" onClick={() => router.push("/setup")}>
            <MapPin className="w-4 h-4" />
            Station Relink
          </Button>
        </nav>

        <div className="pt-6 border-t border-border mt-auto">
          <div className="bg-secondary/20 p-4 rounded-xl mb-4 border border-border/50">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center text-accent text-xs font-bold">
                {user?.email?.[0].toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold truncate">{userData?.firstName || 'Aviator'}</p>
                <p className="text-[10px] text-muted-foreground truncate">Operator Link</p>
              </div>
            </div>
          </div>
          <Button 
            variant="ghost" 
            className="w-full justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/10 rounded-xl"
            onClick={() => {
              // Actual Firebase signout logic could go here
              router.push("/login");
            }}
          >
            <LogOut className="w-4 h-4" />
            Disconnect Terminal
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-6 md:p-10 space-y-10">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-primary">
              <Radio className="w-4 h-4 animate-pulse" />
              <span className="text-[10px] uppercase font-headline tracking-widest font-bold">Live Feed Active</span>
            </div>
            <h1 className="text-4xl font-bold font-headline tracking-tight">
              {userData?.location?.city || "Local"} Station
            </h1>
            <p className="text-muted-foreground font-body text-sm">
              Current feed from the nearest weather station terminal.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="px-4 py-2 bg-green-500/10 rounded-full border border-green-500/30 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] font-headline font-bold text-green-500 uppercase tracking-widest">Station Synced</span>
            </div>
          </div>
        </header>

        {/* 7-Day Live Forecast */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold font-headline uppercase tracking-tight">Live Weather Forecast</h2>
            </div>
            <span className="text-[10px] text-muted-foreground font-headline uppercase tracking-widest">Next 7 Cycles</span>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
            {forecast.map((f, i) => (
              <Card key={i} className="glass-morphism border-border/40 hover:border-primary/50 transition-all group relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-primary/20 group-hover:bg-primary transition-colors" />
                <CardContent className="pt-8 text-center space-y-4">
                  <p className="text-[10px] font-headline uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">{f.day}</p>
                  <div className="text-5xl group-hover:scale-125 transition-transform duration-500 drop-shadow-lg">
                    {f.emoji}
                  </div>
                  <div className="space-y-1">
                    <p className="text-2xl font-bold font-headline">{f.temp}°</p>
                    <p className="text-[9px] uppercase font-bold text-muted-foreground font-headline tracking-tighter">{f.condition}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Real-time Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard icon={Thermometer} label="Station Temp" value="22.8°C" trend="+0.4°" status="stable" />
          <StatCard icon={Wind} label="Wind Speed" value="12.4 kt" trend="-1.2 kt" status="decreasing" />
          <StatCard icon={Droplets} label="Moisture" value="48%" trend="+2%" status="rising" />
          <StatCard icon={Activity} label="Air Pressure" value="1013 hPa" trend="0" status="stable" />
        </div>
      </main>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, trend, status }: { icon: any, label: string, value: string, trend: string, status: string }) {
  const isRising = trend.startsWith('+');
  return (
    <Card className="glass-morphism border-border/40 hover:border-primary/40 transition-all p-6 group">
      <div className="flex items-center justify-between mb-6">
        <div className="p-3 bg-secondary/30 rounded-xl group-hover:bg-primary/10 transition-colors">
          <Icon className="w-5 h-5 text-primary" />
        </div>
        <div className="flex flex-col items-end">
          <span className={`text-[10px] font-headline font-bold uppercase ${isRising ? 'text-green-400' : trend === '0' ? 'text-muted-foreground' : 'text-red-400'}`}>
            {trend}
          </span>
          <span className="text-[8px] uppercase tracking-tighter text-muted-foreground">{status}</span>
        </div>
      </div>
      <p className="text-[10px] text-muted-foreground font-headline uppercase tracking-[0.2em] mb-1">{label}</p>
      <h3 className="text-3xl font-bold font-headline">{value}</h3>
    </Card>
  );
}
