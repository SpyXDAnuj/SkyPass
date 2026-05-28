
"use client";

import { useUser, useFirestore, useDoc, useAuth } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { 
  Wind, 
  Droplets, 
  Activity,
  LogOut,
  LayoutDashboard,
  MapPin,
  Calendar,
  Zap,
  Sunrise,
  Sunset,
  Navigation,
  Globe,
  Crosshair,
  Wifi,
  Loader2,
  AlertCircle,
  ShieldCheck,
  Cpu,
  Search,
  Check,
  Flower2,
  RefreshCw,
  Satellite
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { getWeatherReport, type GetWeatherReportOutput } from "@/ai/flows/get-weather-report";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import Image from "next/image";
import placeholderData from "@/app/lib/placeholder-images.json";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const POPULAR_CITIES = [
  { name: "Dubai", pollination: "12 (Low)", count: 12 },
  { name: "Beijing", pollination: "142 (High)", count: 142 },
  { name: "Delhi", pollination: "285 (Very High)", count: 285 },
  { name: "Sydney", pollination: "25 (Low)", count: 25 },
  { name: "New York", pollination: "68 (Moderate)", count: 68 },
  { name: "Tokyo", pollination: "115 (High)", count: 115 },
  { name: "Bhimdatta", pollination: "18 (Low)", count: 18 },
  { name: "Dhangadhi", pollination: "22 (Low)", count: 22 },
];

export default function StudioPage() {
  const { user, loading: authLoading } = useUser();
  const router = useRouter();
  const db = useFirestore();
  const auth = useAuth();

  const [weatherData, setWeatherData] = useState<GetWeatherReportOutput | null>(null);
  const [loadingWeather, setLoadingWeather] = useState(true);
  const [connectionProgress, setConnectionProgress] = useState(0);
  const [connectionStatus, setConnectionStatus] = useState("Initializing Terminal...");
  const [userIp, setUserIp] = useState<string>("Scanning...");
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<'dashboard' | 'map'>('dashboard');
  
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isChangeConfirmOpen, setIsChangeConfirmOpen] = useState(false);
  const [pendingStation, setPendingStation] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const logo = placeholderData.placeholderImages.find(img => img.id === "minecraft-logo");

  const userDocRef = useMemo(() => {
    if (!db || !user) return null;
    return doc(db, "users", user.uid);
  }, [db, user]);

  const { data: userData } = useDoc(userDocRef);

  useEffect(() => {
    setCurrentTime(new Date());
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  const fetchWeather = async (lat?: number, lng?: number, customLocation?: string) => {
    try {
      setLoadingWeather(true);
      setConnectionProgress(10);
      setConnectionStatus("Engaging Satellite Array...");

      let ip = userIp === "Scanning..." ? "Unknown" : userIp;
      let cityHint = customLocation || "Unknown";
      
      if (!customLocation) {
        try {
          const ipResponse = await fetch('https://ipapi.co/json/');
          const ipData = await ipResponse.json();
          ip = ipData.ip;
          cityHint = ipData.city;
          setUserIp(ip);
          setConnectionProgress(30);
          setConnectionStatus(`Satellite Handshake: ${ip}`);
        } catch (e) {
          console.warn("IP tracking failed:", e);
        }
      } else {
        setConnectionProgress(30);
        setConnectionStatus(`Manual Override: ${customLocation}`);
      }

      await new Promise(r => setTimeout(r, 600));
      setConnectionProgress(50);
      setConnectionStatus("Scanning Atmospheric Nodes...");

      const report = await getWeatherReport({ 
        lat: lat, 
        lng: lng, 
        locationName: cityHint
      });
      
      setConnectionProgress(80);
      setConnectionStatus(`Syncing Node: ${report.stationIp}...`);
      await new Promise(r => setTimeout(r, 400));

      setWeatherData(report);
      setError(null);
      setConnectionProgress(100);
      setConnectionStatus("Terminal Linked.");

      if (db && user) {
        const userRef = doc(db, "users", user.uid);
        updateDoc(userRef, {
          "location.lastCity": report.locationName,
          "location.lastIp": ip,
          lastSeen: serverTimestamp()
        }).catch(async () => {
          const permissionError = new FirestorePermissionError({
            path: userRef.path,
            operation: 'update',
            requestResourceData: { "location.lastCity": report.locationName, "location.lastIp": ip }
          });
          errorEmitter.emit('permission-error', permissionError);
        });
      }

      setTimeout(() => setLoadingWeather(false), 500);

    } catch (err) {
      setError("Satellite Signal Lost.");
      toast({
        variant: "destructive",
        title: "Link Terminated",
        description: "Could not synchronize with satellite array."
      });
      setLoadingWeather(false);
    }
  };

  useEffect(() => {
    if (!user) return;

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => fetchWeather(position.coords.latitude, position.coords.longitude),
        () => fetchWeather(),
        { enableHighAccuracy: false, timeout: 5000, maximumAge: 600000 }
      );
    } else {
      fetchWeather();
    }
  }, [user, db]);

  const initiateStationChange = (stationName: string) => {
    if (stationName === (weatherData?.locationName || userData?.location?.lastCity)) {
      toast({ title: "Node Active", description: `Terminal is already synced with ${stationName}.` });
      return;
    }
    setPendingStation(stationName);
    setIsChangeConfirmOpen(true);
  };

  const confirmStationChange = () => {
    if (pendingStation) {
      setIsSearchOpen(false);
      fetchWeather(undefined, undefined, pendingStation);
      setPendingStation(null);
      setIsChangeConfirmOpen(false);
    }
  };

  const getSeason = () => {
    if (!currentTime) return "Current";
    const month = currentTime.getMonth();
    if (month >= 2 && month <= 4) return "Spring";
    if (month >= 5 && month <= 7) return "Summer";
    if (month >= 8 && month <= 10) return "Autumn";
    return "Winter";
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
      router.push("/login");
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Logout Failed",
        description: "Could not terminate authentication session."
      });
    }
  };

  const filteredCities = POPULAR_CITIES.filter(city => 
    city.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (authLoading && !user) return null;

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20 overflow-hidden relative flex">
      
      <div className="absolute top-6 right-6 z-50">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setIsSearchOpen(true)}
          className="w-12 h-12 bg-black/40 border border-white/10 rounded-2xl glass-morphism hover:bg-primary/20 hover:border-primary/40 transition-all group"
        >
          <Search className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
        </Button>
      </div>

      <aside className="w-72 border-r border-white/5 bg-black/40 hidden xl:flex flex-col p-8 glass-morphism z-20">
        <div className="flex items-center gap-4 mb-16">
          <div className="w-12 h-12 overflow-hidden rounded-2xl shadow-2xl shadow-primary/40 ring-1 ring-white/20">
            {logo && (
              <Image 
                src={logo.imageUrl} 
                alt="SkyPass Logo" 
                width={48} 
                height={48} 
                className="object-cover"
                data-ai-hint={logo.imageHint}
              />
            )}
          </div>
          <div>
            <span className="font-headline font-bold text-2xl tracking-tighter block leading-none">SkyPass</span>
            <span className="text-[8px] uppercase tracking-[0.3em] text-muted-foreground font-bold">Atmospheric Hub</span>
          </div>
        </div>

        <nav className="flex-1 space-y-3">
          <Button 
            variant="ghost" 
            onClick={() => setView('dashboard')}
            className={cn("w-full h-12 justify-start gap-4 rounded-2xl", view === 'dashboard' ? "bg-primary/10 text-primary border border-primary/20" : "text-muted-foreground")}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="font-headline text-sm font-bold">Command Center</span>
          </Button>
          <Button 
            variant="ghost" 
            onClick={() => setView('map')}
            className={cn("w-full h-12 justify-start gap-4 rounded-2xl", view === 'map' ? "bg-primary/10 text-primary border border-primary/20" : "text-muted-foreground")}
          >
            <Globe className="w-5 h-5" />
            <span className="font-headline text-sm font-bold">Global Sat-Map</span>
          </Button>
        </nav>

        <div className="pt-8 border-t border-white/5 mt-auto">
          <div className="bg-white/5 p-5 rounded-3xl mb-6 border border-white/5">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center text-accent text-sm font-black border border-accent/30 shadow-inner">
                {userData?.firstName?.[0] || user?.email?.[0].toUpperCase() || "O"}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-black tracking-tight truncate">{userData?.firstName || user?.displayName || 'Operator'}</p>
                <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-bold">Authenticated</p>
              </div>
            </div>
          </div>
          <Button variant="ghost" className="w-full h-12 justify-start gap-4 text-red-500 hover:bg-red-500/10 rounded-2xl" onClick={() => setIsLogoutConfirmOpen(true)}>
            <LogOut className="w-5 h-5" />
            <span className="font-headline text-sm font-bold uppercase tracking-widest">Terminate</span>
          </Button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto p-6 lg:p-12 space-y-12 relative">
        {loadingWeather ? (
          <div className="h-full flex flex-col items-center justify-center max-w-sm mx-auto space-y-8 text-center animate-in fade-in duration-500">
            <div className="relative">
              <Loader2 className="w-16 h-16 text-primary animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Satellite className="w-6 h-6 text-primary/40" />
              </div>
            </div>
            <div className="w-full space-y-3">
              <p className="text-[10px] uppercase tracking-[0.5em] font-black text-primary animate-pulse">{connectionStatus}</p>
              <Progress value={connectionProgress} className="h-1 bg-white/5" />
            </div>
            <p className="text-muted-foreground text-[10px] uppercase tracking-widest opacity-50">Handshaking with Satellite Node</p>
          </div>
        ) : error ? (
          <div className="h-full flex flex-col items-center justify-center space-y-4">
            <AlertCircle className="w-12 h-12 text-red-500" />
            <p className="font-headline text-xl font-bold">{error}</p>
            <Button onClick={() => window.location.reload()} variant="outline">Retry Sync</Button>
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12 xl:mt-0 mt-20">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <Badge variant="outline" className="px-3 py-1 border-primary/30 text-primary bg-primary/5 rounded-full flex items-center gap-2">
                    <ShieldCheck className="w-3 h-3" />
                    <span className="text-[9px] uppercase tracking-[0.2em] font-black">Link: {userIp}</span>
                  </Badge>
                  <Badge variant="outline" className="px-3 py-1 border-accent/30 text-accent bg-accent/5 rounded-full flex items-center gap-2">
                    <Wifi className="w-3 h-3" />
                    <span className="text-[9px] uppercase tracking-[0.2em] font-black">Node: {weatherData?.stationIp}</span>
                  </Badge>
                </div>
                <div className="space-y-1">
                  <h1 className="text-6xl font-black font-headline tracking-tighter text-white">
                    {weatherData?.locationName}
                  </h1>
                  <p className="text-muted-foreground font-body text-lg max-w-xl">
                    Satellite Link: <span className="text-white font-bold">{weatherData?.stationName}</span> Active.
                  </p>
                </div>
              </div>
              <div className="bg-black/40 p-6 rounded-[2.5rem] border border-white/5 glass-morphism shadow-2xl flex items-center gap-6">
                <div className="text-right">
                  <p className="text-[10px] uppercase font-black tracking-[0.3em] text-muted-foreground mb-1">Station Time</p>
                  <p className="text-3xl font-black font-headline tabular-nums leading-none">
                    {currentTime?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || "00:00"}
                  </p>
                </div>
                <div className="w-px h-10 bg-white/10" />
                <div className="text-left">
                  <p className="text-[10px] uppercase font-black tracking-[0.3em] text-muted-foreground mb-1">Cycle</p>
                  <p className="text-xl font-bold font-headline text-accent leading-none uppercase">{getSeason()}</p>
                </div>
              </div>
            </header>

            {view === 'dashboard' ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <Card className="lg:col-span-2 glass-morphism border-white/5 bg-gradient-to-br from-primary/20 via-black/40 to-black/60 rounded-[3rem] overflow-hidden group shadow-2xl relative">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[100px] -mr-32 -mt-32 rounded-full" />
                  <CardHeader className="p-10 pb-0 flex flex-row items-center justify-between">
                    <div>
                      <p className="text-xs uppercase font-black tracking-[0.4em] text-primary mb-2">Ambient Telemetry</p>
                      <h3 className="text-8xl font-black font-headline tracking-tighter group-hover:scale-105 transition-transform duration-700">
                        {weatherData?.current.temp.toFixed(1)}°C
                      </h3>
                    </div>
                    <div className="text-[120px] drop-shadow-[0_0_50px_rgba(59,130,246,0.3)] animate-bounce [animation-duration:4s]">
                      {weatherData?.forecast[0].emoji}
                    </div>
                  </CardHeader>
                  <CardContent className="p-10 pt-4">
                    <div className="flex flex-wrap gap-8 mt-4">
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-white/5 rounded-2xl"><Sunrise className="w-5 h-5 text-accent" /></div>
                        <div>
                          <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest">Sunrise</p>
                          <p className="text-sm font-bold">{weatherData?.current.sunrise}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-white/5 rounded-2xl"><Sunset className="w-5 h-5 text-primary" /></div>
                        <div>
                          <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest">Sunset</p>
                          <p className="text-sm font-bold">{weatherData?.current.sunset}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-white/5 rounded-2xl"><Navigation className="w-5 h-5 text-green-400" /></div>
                        <div>
                          <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest">Visibility</p>
                          <p className="text-sm font-bold">{weatherData?.current.visibility} km</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="space-y-8">
                  <StatCard 
                    icon={Flower2} 
                    label="Satellite Pollination Scan" 
                    value={`${weatherData?.current.pollinationCount} G/M³`} 
                    trend={weatherData?.current.pollinationLevel || "Low"} 
                    subValue="Atmospheric Grain Conc." 
                  />
                  <StatCard icon={Wind} label="Wind Speed" value={`${weatherData?.current.windSpeed} kt`} trend="STABLE" subValue="Atmospheric Flow" />
                  <StatCard icon={Droplets} label="Humidity" value={`${weatherData?.current.humidity}%`} trend="NOMINAL" subValue="Node Linking" />
                </div>

                <div className="lg:col-span-3 space-y-8 mt-8">
                  <div className="flex items-center gap-4 px-2">
                    <div className="p-3 bg-primary/10 rounded-2xl ring-1 ring-primary/30">
                      <Calendar className="w-6 h-6 text-primary" />
                    </div>
                    <h2 className="text-3xl font-black font-headline uppercase tracking-tighter">Satellite Projection</h2>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-6">
                    {weatherData?.forecast.map((f, i) => (
                      <Card key={i} className="glass-morphism border-white/5 hover:border-primary/40 transition-all group relative overflow-hidden rounded-[2.5rem]">
                        <CardContent className="pt-10 pb-10 text-center space-y-6">
                          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground">{f.day}</p>
                          <div className="text-5xl group-hover:scale-125 transition-all duration-700">{f.emoji}</div>
                          <div className="space-y-2">
                            <p className="text-3xl font-black font-headline tracking-tighter">{f.temp}°</p>
                            <Badge variant="secondary" className="text-[8px] uppercase font-black px-2 py-0.5 bg-white/5">
                              {f.condition}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full animate-in fade-in zoom-in duration-500">
                <header className="mb-12">
                   <h1 className="text-5xl font-black font-headline tracking-tighter text-white mb-2">Global Sat-Map</h1>
                   <p className="text-muted-foreground">Satellite Tracking for Node: {userIp}</p>
                </header>
                <div className="relative aspect-video w-full bg-black/40 rounded-[3rem] border border-white/5 overflow-hidden glass-morphism shadow-2xl group">
                   <div className="absolute inset-0 bg-[url('https://picsum.photos/seed/map/1920/1080')] bg-cover bg-center opacity-40 grayscale group-hover:grayscale-0 transition-all duration-1000" />
                   <div className="absolute inset-0 bg-primary/10 mix-blend-overlay" />
                   <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent,black_80%)]" />
                   <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary flex flex-col items-center gap-2">
                     <div className="relative">
                       <div className="absolute -inset-4 bg-primary/20 rounded-full blur-xl animate-pulse" />
                       <Crosshair className="w-8 h-8 relative z-10" />
                     </div>
                     <div className="bg-black/80 px-4 py-2 rounded-xl border border-white/10 glass-morphism text-[10px] font-black uppercase tracking-widest">
                       Locked: {weatherData?.locationName}
                     </div>
                   </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <Dialog open={isSearchOpen} onOpenChange={setIsSearchOpen}>
        <DialogContent className="glass-morphism border-white/10 rounded-[2.5rem] shadow-2xl max-w-xl p-0 overflow-hidden">
          <DialogHeader className="p-8 border-b border-white/5">
            <DialogTitle className="text-2xl font-black font-headline tracking-tighter text-white mb-6">Satellite Node Directory</DialogTitle>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input 
                placeholder="Search for weather station..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-14 pl-12 bg-black/20 border-white/10 rounded-2xl focus:ring-primary focus:border-primary/50 text-white text-base"
              />
            </div>
          </DialogHeader>
          <div className="p-8 space-y-8 max-h-[60vh] overflow-y-auto">
            <div className="space-y-4">
              <h3 className="text-[10px] uppercase font-black tracking-[0.4em] text-primary">Your currently joined station</h3>
              <div className="p-5 bg-primary/10 border border-primary/30 rounded-2xl flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-primary/20 rounded-xl"><Wifi className="w-5 h-5 text-primary" /></div>
                  <div>
                    <p className="text-sm font-black font-headline text-white">{weatherData?.locationName || userData?.location?.lastCity || "Dhangadhi"}</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Primary Hub Node</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-[8px] uppercase font-bold text-muted-foreground">Pollination Count</p>
                    <p className="text-xs font-black text-white">{weatherData?.current.pollinationCount || 22} G/M³</p>
                  </div>
                  <Check className="w-5 h-5 text-primary" />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-[10px] uppercase font-black tracking-[0.4em] text-muted-foreground">Global Satellite Nodes</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredCities.map((city) => (
                  <button 
                    key={city.name}
                    onClick={() => initiateStationChange(city.name)}
                    className="p-5 bg-white/5 border border-white/5 hover:border-primary/40 rounded-2xl flex flex-col items-start gap-4 transition-all group text-left"
                  >
                    <div className="w-full flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <MapPin className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                        <span className="font-headline font-bold text-sm text-white">{city.name}</span>
                      </div>
                      {(weatherData?.locationName || userData?.location?.lastCity) === city.name ? (
                        <Check className="w-4 h-4 text-primary" />
                      ) : (
                        <Badge variant="outline" className="text-[8px] uppercase tracking-tighter bg-black/40 border-white/10">Sync</Badge>
                      )}
                    </div>
                    <div className="w-full flex items-center justify-between pt-2 border-t border-white/5">
                      <div className="flex items-center gap-2">
                        <Flower2 className="w-3 h-3 text-accent" />
                        <span className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest">Pollination Scan</span>
                      </div>
                      <span className={cn(
                        "text-[10px] font-black tabular-nums",
                        city.count > 100 ? "text-red-400" : city.count > 50 ? "text-amber-400" : "text-green-400"
                      )}>{city.count} G/M³</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter className="p-6 bg-black/40 border-t border-white/5">
            <p className="text-[8px] uppercase tracking-[0.5em] text-muted-foreground font-black mx-auto">Satellite Array Online & Validating...</p>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isChangeConfirmOpen} onOpenChange={setIsChangeConfirmOpen}>
        <AlertDialogContent className="glass-morphism border-white/10 rounded-[2.5rem] shadow-2xl max-w-sm">
          <AlertDialogHeader className="text-center space-y-4 pt-6">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary">
              <RefreshCw className="w-8 h-8 animate-spin" />
            </div>
            <AlertDialogTitle className="text-2xl font-black font-headline tracking-tighter text-white">Reroute Link?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground font-body text-sm leading-relaxed">
              Are you sure you want to reroute satellite telemetry to <span className="text-white font-bold">{pendingStation}</span>?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-8 flex-row gap-3">
            <AlertDialogCancel asChild>
              <Button variant="ghost" className="flex-1 h-12 bg-white/5 border border-white/5 rounded-2xl">Abort</Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button onClick={confirmStationChange} className="flex-1 h-12 bg-primary hover:bg-primary/90 text-white font-headline rounded-2xl shadow-lg">Confirm</Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={isLogoutConfirmOpen} onOpenChange={setIsLogoutConfirmOpen}>
        <AlertDialogContent className="glass-morphism border-white/10 rounded-3xl shadow-2xl max-w-sm">
          <AlertDialogHeader className="text-center space-y-4 pt-6">
            <div className="mx-auto w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center text-red-500"><LogOut className="w-8 h-8" /></div>
            <AlertDialogTitle className="text-2xl font-black font-headline tracking-tighter text-white">Terminate Link?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground font-body text-sm">This will disconnect your terminal from all active satellite feeds.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-8 flex-row gap-3">
            <AlertDialogCancel asChild><Button variant="ghost" className="flex-1 h-12 bg-white/5 border border-white/5 rounded-2xl">Abort</Button></AlertDialogCancel>
            <AlertDialogAction asChild><Button onClick={handleLogout} className="flex-1 h-12 bg-red-500 hover:bg-red-600 text-white font-headline rounded-2xl">Confirm</Button></AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, trend, subValue }: { icon: any, label: string, value: string, trend: string, subValue: string }) {
  return (
    <Card className="glass-morphism border-white/5 hover:border-primary/30 transition-all p-8 group rounded-[2.5rem] shadow-xl overflow-hidden relative">
      <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 blur-3xl -mr-12 -mt-12 rounded-full" />
      <div className="flex items-center justify-between mb-8">
        <div className="p-4 bg-black/30 rounded-[1.25rem] ring-1 ring-white/10 group-hover:ring-primary/40 transition-all">
          <Icon className="w-6 h-6 text-primary" />
        </div>
        <div className="text-right">
          <p className={cn(
            "text-[10px] font-black uppercase tracking-widest",
            trend === "Low" || trend === "STABLE" ? "text-green-400" : "text-amber-400"
          )}>{trend}</p>
          <p className="text-[8px] uppercase tracking-tighter text-muted-foreground font-bold">Status</p>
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
