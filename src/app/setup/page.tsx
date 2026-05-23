
"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore } from "@/firebase";
import { doc, updateDoc } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, MapPin, Check, Satellite, Radio, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

// Mock Data
const COUNTRIES = ["Canada", "USA", "UK", "Australia", "Germany"].sort();
const PROVINCES: Record<string, string[]> = {
  "Canada": ["Ontario", "Quebec", "Alberta", "BC"].sort(),
  "USA": ["California", "New York", "Texas", "Florida"].sort(),
  "UK": ["England", "Scotland", "Wales", "NI"].sort(),
  "Australia": ["NSW", "Victoria", "Queensland"].sort(),
  "Germany": ["Bavaria", "Berlin", "Hamburg"].sort(),
};
const CITIES: Record<string, string[]> = {
  "Ontario": ["Toronto", "Ottawa", "Hamilton"].sort(),
  "Quebec": ["Montreal", "Quebec City", "Laval"].sort(),
  "California": ["Los Angeles", "San Francisco", "San Diego"].sort(),
  "New York": ["NYC", "Buffalo", "Rochester"].sort(),
};

export default function SetupPage() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();

  const [step, setStep] = useState(1); // 1: Country, 2: Province, 3: City, 4: Connecting
  const [selection, setSelection] = useState({ country: "", province: "", city: "" });
  const [search, setSearch] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const currentList = useMemo(() => {
    let list: string[] = [];
    if (step === 1) list = COUNTRIES;
    if (step === 2) list = PROVINCES[selection.country] || [];
    if (step === 3) list = CITIES[selection.province] || [];
    
    return list.filter(item => item.toLowerCase().includes(search.toLowerCase()));
  }, [step, selection, search]);

  const handleSelect = (item: string) => {
    if (step === 1) {
      setSelection({ ...selection, country: item, province: "", city: "" });
      setStep(2);
    } else if (step === 2) {
      setSelection({ ...selection, province: item, city: "" });
      setStep(3);
    } else if (step === 3) {
      setSelection({ ...selection, city: item });
      startConnection(item);
    }
    setSearch("");
  };

  const startConnection = async (city: string) => {
    setStep(4);
    // Simulate AI connection
    setTimeout(async () => {
      if (!user) return;
      setIsSaving(true);
      try {
        await updateDoc(doc(db, "users", user.uid), {
          location: { ...selection, city }
        });
        toast({ title: "Connected!", description: `Linked to ${city} weather systems.` });
        router.push("/studio");
      } catch (e) {
        toast({ variant: "destructive", title: "Connection Failed", description: "Could not sync location." });
        setStep(3);
      } finally {
        setIsSaving(false);
      }
    }, 3000);
  };

  if (authLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <div className="max-w-2xl w-full space-y-8">
        {step < 4 && (
          <>
            <div className="text-center space-y-2">
              <h1 className="text-4xl font-bold font-headline">Let's get started</h1>
              <p className="text-muted-foreground">Select your {step === 1 ? "country" : step === 2 ? "province" : "city"}</p>
            </div>

            <Card className="glass-morphism">
              <CardHeader>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder={`Search ${step === 1 ? "countries" : step === 2 ? "provinces" : "cities"}...`}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </CardHeader>
              <CardContent className="max-h-[400px] overflow-y-auto space-y-1">
                {currentList.length > 0 ? (
                  currentList.map(item => (
                    <button
                      key={item}
                      onClick={() => handleSelect(item)}
                      className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-secondary/50 transition-colors group text-left"
                    >
                      <div className="flex items-center gap-3">
                        <MapPin className="w-4 h-4 text-muted-foreground group-hover:text-accent" />
                        <span>{item}</span>
                      </div>
                      <Check className="w-4 h-4 opacity-0 group-hover:opacity-100 text-accent" />
                    </button>
                  ))
                ) : (
                  <div className="p-10 text-center text-muted-foreground">No matches found</div>
                )}
              </CardContent>
            </Card>

            <div className="flex justify-center gap-2">
              {[1, 2, 3].map(i => (
                <div key={i} className={`h-1.5 w-12 rounded-full transition-colors ${step >= i ? 'bg-primary' : 'bg-muted'}`} />
              ))}
            </div>
          </>
        )}

        {step === 4 && (
          <div className="text-center space-y-12 animate-in zoom-in duration-500">
            <div className="relative w-32 h-32 mx-auto">
              <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping" />
              <div className="relative z-10 w-full h-full rounded-full bg-card border-2 border-primary flex items-center justify-center">
                <Satellite className="w-16 h-16 text-primary animate-bounce" />
              </div>
            </div>
            
            <div className="space-y-4">
              <h2 className="text-3xl font-bold font-headline">Connecting to Systems...</h2>
              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Radio className="w-4 h-4 text-green-500 animate-pulse" />
                  <span>Searching for local weather app...</span>
                </div>
                <div className="flex items-center gap-2 opacity-50">
                  <Radio className="w-4 h-4 text-accent" />
                  <span>Relaying via Orbital Satellite 11-B...</span>
                </div>
              </div>
            </div>

            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Establishing secure link for {selection.city}</p>
          </div>
        )}
      </div>
    </div>
  );
}
