
"use client";

import { useUser, useFirestore, useDoc } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { 
  Cloud, 
  Wind, 
  Thermometer, 
  Droplets, 
  Activity,
  LogOut,
  LayoutDashboard,
  Radio,
  MapPin,
  Calendar,
  Zap,
  RefreshCw,
  Sun,
  Sunrise,
  Sunset,
  Navigation,
  Compass,
  Eye,
  Waves
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { doc } from "firebase/firestore";
import { Badge } from "@/components/ui/badge";

export default function StudioPage() {
  const { user, loading: authLoading } = useUser();
  const router = useRouter();
  const db = useFirestore();

  const userDocRef = useMemo(() => {
    if (!db || !user) return null;
    return doc(db, "users", user.uid);
  }, [db, user]);

  const { data: userData, loading: userLoading } = useDoc(userDocRef);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  useEffect(() => {
    setCurrentTime(new Date());
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
    if (!userLoading && userData && !userData.location?.country) {
      router.push("/setup");
    }
  }, [user, authLoading, userLoading, userData, router]);

  const getSeason = () => {
    if (!currentTime) return "Loading...";
    const month = currentTime.getMonth();
    if (month >= 2 && month <= 4) return "Spring";
    if (month >= 5 && month <= 7) return "Summer";
    if (month >= 8 && month <= 10) return "Autumn";
    return "Winter";
  };

  const forecast = [
    { day: "Mon", temp: 24, condition: "Sunny", emoji: "☀️" },
    { day: "Tue", temp: 19, condition: "Clouds", emoji: "☁️" },
    { day: "Wed", temp: 17, condition: "Rain", emoji: "⛈️" },
    { day: "Thu", temp: 22, condition: "Clouds", emoji: "☁️" },
    { day: "Fri", temp: 26, condition: "Sunny", emoji: "☀️" },
    { day: "Sat", temp: 21, condition: "Rain", emoji: "⛈️" },
    { day: "Sun", temp: 25, condition: "Sunny", emoji: "☀️" },
  ];

  if (authLoading || userLoading || !currentTime) return (
    <div className="h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <RefreshCw className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] uppercase font-bold tracking-[0.5em] text-primary">Establishing Satellite Link...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background text-foreground selection:bg-primary/20">
      {/* Sidebar */}
      <aside className="w-72 border-r border-white/5 bg-black/40 hidden xl:flex flex-col p-8 glass-morphism">
        <div className="flex items-center gap-4 mb-16">
          <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-2xl shadow-primary/40 ring-1 ring-white/20">
            <Zap className="w-7 h-7 text-white fill-white" />
          </div>
          <div>
            <span className="font-headline font-bold text-2xl tracking-tighter block leading-none">SkyPass</span>
            <span className="text-[8px] uppercase tracking-[0.3em] text-muted-foreground font-bold">Atmospheric Hub</span>
          </div>
        </div>

        <nav className="flex-1 space-y-3">
          <Button variant="ghost" className="w-full h-12 justify-start gap-4 bg-primary/10 text-primary border border-primary/20 rounded-2xl">
            <LayoutDashboard className="w-5 h-5" />
            <span className="font-headline text-sm font-bold">Command Center</span>
          </Button>
          <Button variant="ghost" className="w-full h-12 justify-start gap-4 text-muted-foreground hover:bg-white/5 rounded-2xl" onClick={() => router.push("/setup")}>
            <MapPin className="w-5 h-5" />
            <span className="font-headline text-sm">Target Region</span>
          </Button>
          <Button variant="ghost" className="w-full h-12 justify-start gap-4 text-muted-foreground hover:bg-white/5 rounded-2xl">
            <Compass className="w-5 h-5" />
            <span className="font-headline text-sm">Global Sat-Map</span>
          </Button>
        </nav>

        <div className="pt-8 border-t border-white/5 mt-auto">
          <div className="bg-white/5 p-5 rounded-3xl mb-6 border border-white/5">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center text-accent text-sm font-black border border-accent/30 shadow-inner">
                {user?.email?.[0].toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-black tracking-tight truncate">{userData?.firstName || 'Unknown Operator'}</p>
                <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-bold">Authorized Access</p>
              </div>
            </div>
          </div>
          <Button 
            variant="ghost" 
            className="w-full h-12 justify-start gap-4 text-red-500 hover:text-red-400 hover:bg-red-500/10 rounded-2xl transition-all"
            onClick={() => router.push("/login")}
          >
            <LogOut className="w-5 h-5" />
            <span className="font-headline text-sm font-bold uppercase tracking-widest">Terminate Link</span>
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-6 lg:p-12 space-y-12 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.08),transparent_50%)]">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="px-3 py-1 border-primary/30 text-primary bg-primary/5 rounded-full flex items-center gap-2">
                <Radio className="w-3 h-3 animate-pulse" />
                <span className="text-[9px] uppercase tracking-[0.2em] font-black">Live Satellite Feed</span>
              </Badge>
              <Badge variant="outline" className="px-3 py-1 border-green-500/30 text-green-500 bg-green-500/5 rounded-full flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping" />
                <span className="text-[9px] uppercase tracking-[0.2em] font-black">Link Active</span>
              </Badge>
            </div>
            <div className="space-y-1">
              <h1 className="text-6xl font-black font-headline tracking-tighter text-white">
                {userData?.location?.country || "Global"}
              </h1>
              <p className="text-muted-foreground font-body text-lg max-w-xl">
                Real-time atmospheric monitoring for the <span className="text-white font-bold">{getSeason()}</span> cycle. 
              </p>
            </div>
          </div>
          <div className="flex items-center gap-6 bg-black/40 p-6 rounded-[2.5rem] border border-white/5 glass-morphism shadow-2xl">
            <div className="text-right">
              <p className="text-[10px] uppercase font-black tracking-[0.3em] text-muted-foreground mb-1">Local Terminal Time</p>
              <p className="text-3xl font-black font-headline tabular-nums leading-none">
                {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </p>
            </div>
            <div className="w-px h-10 bg-white/10" />
            <div className="text-left">
              <p className="text-[10px] uppercase font-black tracking-[0.3em] text-muted-foreground mb-1">Current Cycle</p>
              <p className="text-xl font-bold font-headline text-accent leading-none uppercase">{getSeason()}</p>
            </div>
          </div>
        </header>

        {/* Primary Data Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Weather Card */}
          <Card className="lg:col-span-2 glass-morphism border-white/5 bg-gradient-to-br from-primary/20 via-black/40 to-black/60 rounded-[3rem] overflow-hidden group shadow-2xl relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[100px] -mr-32 -mt-32 rounded-full" />
            <CardHeader className="p-10 pb-0 flex flex-row items-center justify-between">
              <div>
                <p className="text-xs uppercase font-black tracking-[0.4em] text-primary mb-2">Primary Temperature</p>
                <h3 className="text-8xl font-black font-headline tracking-tighter group-hover:scale-105 transition-transform duration-700">22.8°C</h3>
              </div>
              <div className="text-[120px] drop-shadow-[0_0_50px_rgba(59,130,246,0.3)] animate-bounce duration-[4s]">☀️</div>
            </CardHeader>
            <CardContent className="p-10 pt-4">
              <div className="flex flex-wrap gap-8 mt-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-white/5 rounded-2xl"><Sunrise className="w-5 h-5 text-accent" /></div>
                  <div>
                    <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest">Sunrise</p>
                    <p className="text-sm font-bold">06:12 AM</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-white/5 rounded-2xl"><Sunset className="w-5 h-5 text-primary" /></div>
                  <div>
                    <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest">Sunset</p>
                    <p className="text-sm font-bold">07:44 PM</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-white/5 rounded-2xl"><Navigation className="w-5 h-5 text-green-400" /></div>
                  <div>
                    <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest">Visibility</p>
                    <p className="text-sm font-bold">14.2 km</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Secondary Stats Column */}
          <div className="space-y-8">
            <StatCard icon={Wind} label="Wind Velocity" value="12.4 kt" trend="-1.2 kt" subValue="Direction: NW" />
            <StatCard icon={Droplets} label="Humidity Index" value="48%" trend="+2%" subValue="Dew Pt: 12°" />
            <StatCard icon={Activity} label="Barometer" value="1013 hPa" trend="0" subValue="Stable" />
          </div>
        </div>

        {/* 7-Day Live Forecast */}
        <section className="space-y-8">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-2xl ring-1 ring-primary/30">
                <Calendar className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-3xl font-black font-headline uppercase tracking-tighter">7-Day Projection</h2>
            </div>
            <p className="text-[10px] uppercase font-black tracking-[0.3em] text-muted-foreground">Updated: Every 120s</p>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-6">
            {forecast.map((f, i) => (
              <Card key={i} className="glass-morphism border-white/5 hover:border-primary/40 transition-all group relative overflow-hidden rounded-[2.5rem] shadow-xl">
                <div className="absolute top-0 left-0 w-full h-1 bg-primary/10 group-hover:bg-primary transition-colors duration-500" />
                <CardContent className="pt-10 pb-10 text-center space-y-6">
                  <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground group-hover:text-primary transition-colors">{f.day}</p>
                  <div className="text-5xl group-hover:scale-125 transition-all duration-700 drop-shadow-[0_0_20px_rgba(255,255,255,0.1)] filter grayscale group-hover:grayscale-0">
                    {f.emoji}
                  </div>
                  <div className="space-y-2">
                    <p className="text-3xl font-black font-headline tracking-tighter">{f.temp}°</p>
                    <Badge variant="secondary" className="text-[8px] uppercase font-black px-2 py-0.5 bg-white/5 border-white/5 text-muted-foreground group-hover:bg-primary/20 group-hover:text-primary transition-all">
                      {f.condition}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Bottom Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12">
          <div className="p-8 rounded-[2.5rem] border border-white/5 bg-black/20 flex items-center gap-6 hover:bg-black/30 transition-all">
            <div className="p-4 bg-orange-500/10 rounded-2xl"><Sun className="w-8 h-8 text-orange-500" /></div>
            <div>
              <p className="text-[10px] uppercase font-black tracking-[0.3em] text-muted-foreground mb-1">UV Radiation</p>
              <p className="text-2xl font-black font-headline">4.2 - Moderate</p>
            </div>
          </div>
          <div className="p-8 rounded-[2.5rem] border border-white/5 bg-black/20 flex items-center gap-6 hover:bg-black/30 transition-all">
            <div className="p-4 bg-blue-500/10 rounded-2xl"><Waves className="w-8 h-8 text-blue-500" /></div>
            <div>
              <p className="text-[10px] uppercase font-black tracking-[0.3em] text-muted-foreground mb-1">Air Quality</p>
              <p className="text-2xl font-black font-headline">28 - Excellent</p>
            </div>
          </div>
          <div className="p-8 rounded-[2.5rem] border border-white/5 bg-black/20 flex items-center gap-6 hover:bg-black/30 transition-all">
            <div className="p-4 bg-purple-500/10 rounded-2xl"><Eye className="w-8 h-8 text-purple-500" /></div>
            <div>
              <p className="text-[10px] uppercase font-black tracking-[0.3em] text-muted-foreground mb-1">Cloud Density</p>
              <p className="text-2xl font-black font-headline">12% - Sparse</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, trend, subValue }: { icon: any, label: string, value: string, trend: string, subValue: string }) {
  const isRising = trend.startsWith('+');
  return (
    <Card className="glass-morphism border-white/5 hover:border-primary/30 transition-all p-8 group rounded-[2.5rem] shadow-xl overflow-hidden relative">
      <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 blur-3xl -mr-12 -mt-12 rounded-full group-hover:bg-primary/10 transition-colors" />
      <div className="flex items-center justify-between mb-8">
        <div className="p-4 bg-black/30 rounded-[1.25rem] ring-1 ring-white/10 group-hover:ring-primary/40 transition-all">
          <Icon className="w-6 h-6 text-primary" />
        </div>
        <div className="text-right">
          <p className={`text-[10px] font-black uppercase tracking-widest ${isRising ? 'text-green-400' : trend === '0' ? 'text-muted-foreground' : 'text-red-400'}`}>
            {trend}
          </p>
          <p className="text-[8px] uppercase tracking-tighter text-muted-foreground font-bold">Variability</p>
        </div>
      </div>
      <div>
        <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.4em] mb-2">{label}</p>
        <h3 className="text-4xl font-black font-headline tracking-tighter text-white mb-2">{value}</h3>
        <p className="text-[10px] text-primary font-bold uppercase tracking-widest">{subValue}</p>
      </div>
    </Card>
  );
}
