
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
  Satellite,
  Shield,
  MapPin,
  Calendar
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { doc } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";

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
    { day: "Mon", temp: 22, condition: "sunny", emoji: "☀️" },
    { day: "Tue", temp: 19, condition: "clouds", emoji: "☁️" },
    { day: "Wed", temp: 18, condition: "rain", emoji: "🌧️" },
    { day: "Thu", temp: 24, condition: "sunny", emoji: "☀️" },
    { day: "Fri", temp: 21, condition: "clouds", emoji: "☁️" },
    { day: "Sat", temp: 20, condition: "clouds", emoji: "☁️" },
    { day: "Sun", temp: 23, condition: "sunny", emoji: "☀️" },
  ];

  if (authLoading || userLoading) return (
    <div className="h-screen flex items-center justify-center bg-background">
      <Activity className="w-10 h-10 text-primary animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card/50 hidden md:flex flex-col p-6">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <span className="font-headline font-bold text-xl tracking-tight">SkyPass</span>
        </div>

        <nav className="flex-1 space-y-2">
          <Button variant="ghost" className="w-full justify-start gap-3 bg-secondary/50 text-accent">
            <LayoutDashboard className="w-4 h-4" />
            Dashboard
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground" onClick={() => router.push("/setup")}>
            <MapPin className="w-4 h-4" />
            Change Location
          </Button>
        </nav>

        <div className="pt-6 border-t border-border mt-auto">
          <div className="flex items-center gap-3 px-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent text-xs font-bold">
              {user?.email?.[0].toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-medium truncate">{user?.email}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Active Link</p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            className="w-full justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={() => router.push("/login")}
          >
            <LogOut className="w-4 h-4" />
            Disconnect
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-6 md:p-10 space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold font-headline">
              {userData?.location?.city || "Atmospheric"} Studio
            </h1>
            <p className="text-muted-foreground font-body">
              Synced via {userData?.location?.city ? "Weather Satellite GS-9" : "Local Telemetry"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 bg-secondary/30 rounded-full border border-border flex items-center gap-2">
              <Satellite className="w-4 h-4 text-primary animate-pulse" />
              <span className="text-xs font-headline uppercase tracking-widest">Orbital Link Active</span>
            </div>
          </div>
        </header>

        {/* 7-Day Forecast */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-accent">
            <Calendar className="w-5 h-5" />
            <h2 className="text-xl font-bold font-headline uppercase tracking-tight">7-Day Forecast</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
            {forecast.map((f, i) => (
              <Card key={i} className="glass-morphism border-border/50 hover:border-primary/50 transition-all group">
                <CardContent className="pt-6 text-center space-y-3">
                  <p className="text-xs font-headline uppercase tracking-widest text-muted-foreground">{f.day}</p>
                  <div className="text-4xl group-hover:scale-125 transition-transform duration-300">
                    {f.emoji}
                  </div>
                  <div className="space-y-1">
                    <p className="text-2xl font-bold font-headline">{f.temp}°</p>
                    <p className="text-[10px] uppercase text-muted-foreground font-headline tracking-tighter">{f.condition}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard icon={Thermometer} label="Ambient Temp" value="22.4°C" trend="+1.2%" />
          <StatCard icon={Wind} label="Wind Velocity" value="14.8 kt" trend="-2.4%" />
          <StatCard icon={Droplets} label="Humidity" value="44%" trend="+0.5%" />
          <StatCard icon={Cloud} label="Cloud Ceiling" value="12,500 ft" trend="Stable" />
        </div>
      </main>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, trend }: { icon: any, label: string, value: string, trend: string }) {
  const isUp = trend.startsWith('+');
  return (
    <Card className="glass-morphism border-border/50 hover:border-primary/50 transition-colors">
      <CardContent className="pt-6">
        <div className="flex items-center justify-between mb-4">
          <div className="p-2 bg-secondary/50 rounded-lg">
            <Icon className="w-5 h-5 text-accent" />
          </div>
          <span className={`text-xs font-headline ${isUp ? 'text-green-400' : 'text-red-400'}`}>{trend}</span>
        </div>
        <p className="text-xs text-muted-foreground font-headline uppercase tracking-widest mb-1">{label}</p>
        <h3 className="text-2xl font-bold font-headline">{value}</h3>
      </CardContent>
    </Card>
  );
}
