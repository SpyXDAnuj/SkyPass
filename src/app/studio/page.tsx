
"use client";

import { useUser, useFirestore, useCollection } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { 
  Cloud, 
  Wind, 
  Thermometer, 
  Droplets, 
  TrendingUp, 
  Activity,
  LogOut,
  LayoutDashboard,
  Navigation,
  Shield
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ChartTooltip, 
  ResponsiveContainer 
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

export default function StudioPage() {
  const { user, loading: authLoading } = useUser();
  const router = useRouter();
  const db = useFirestore();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  const reportsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, "reports"), orderBy("timestamp", "desc"), limit(20));
  }, [db]);

  const { data: reports, loading: reportsLoading } = useCollection(reportsQuery);

  const mockChartData = [
    { name: '00:00', temp: 15, pressure: 1013 },
    { name: '04:00', temp: 12, pressure: 1011 },
    { name: '08:00', temp: 18, pressure: 1015 },
    { name: '12:00', temp: 24, pressure: 1012 },
    { name: '16:00', temp: 22, pressure: 1010 },
    { name: '20:00', temp: 17, pressure: 1014 },
  ];

  if (authLoading) return (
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
          <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground">
            <Navigation className="w-4 h-4" />
            Flight Paths
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground">
            <TrendingUp className="w-4 h-4" />
            Atmosphere Analysis
          </Button>
        </nav>

        <div className="pt-6 border-t border-border mt-auto">
          <div className="flex items-center gap-3 px-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent text-xs font-bold">
              {user?.email?.[0].toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-medium truncate">{user?.email}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Aviator Tier</p>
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
            <h1 className="text-3xl font-bold font-headline">Atmospheric Studio</h1>
            <p className="text-muted-foreground font-body">Live telemetry from the upper troposphere.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 bg-secondary/30 rounded-full border border-border flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs font-headline uppercase tracking-widest">System Nominal</span>
            </div>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard icon={Thermometer} label="Ambient Temp" value="22.4°C" trend="+1.2%" />
          <StatCard icon={Wind} label="Wind Velocity" value="14.8 kt" trend="-2.4%" />
          <StatCard icon={Droplets} label="Humidity" value="44%" trend="+0.5%" />
          <StatCard icon={Cloud} label="Cloud Ceiling" value="12,500 ft" trend="Stable" />
        </div>

        {/* Charts and Reports */}
        <div className="grid lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 glass-morphism border-border/50">
            <CardHeader>
              <CardTitle className="font-headline text-lg">Temperature Variance (24h)</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mockChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                  <XAxis dataKey="name" stroke="#666" fontSize={12} />
                  <YAxis stroke="#666" fontSize={12} />
                  <ChartTooltip 
                    contentStyle={{ backgroundColor: '#14171a', border: '1px solid #333' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Line type="monotone" dataKey="temp" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: 'hsl(var(--primary))' }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="glass-morphism border-border/50">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-headline text-lg">Local Reports</CardTitle>
              <Button size="sm" variant="outline" className="text-xs h-7">View All</Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {reportsLoading ? (
                Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-lg" />)
              ) : reports && reports.length > 0 ? (
                reports.map((report: any) => (
                  <div key={report.id} className="p-3 bg-secondary/20 rounded-lg border border-border/50 flex justify-between items-center">
                    <div>
                      <p className="text-sm font-medium">{report.condition || "Clear Skies"}</p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{report.altitude} FT // {new Date(report.timestamp?.seconds * 1000).toLocaleTimeString()}</p>
                    </div>
                    <span className="text-accent font-mono text-sm">{report.temperature}°</span>
                  </div>
                ))
              ) : (
                <div className="text-center py-10 text-muted-foreground font-body italic text-sm">
                  No reports logged in this sector.
                </div>
              )}
            </CardContent>
          </Card>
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
