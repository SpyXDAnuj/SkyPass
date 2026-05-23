
"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore } from "@/firebase";
import { doc, updateDoc } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, MapPin, Check, Radio, Loader2, Thermometer, Wind } from "lucide-react";
import { toast } from "@/hooks/use-toast";

// Expanded Mock Data
const COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Argentina", "Armenia", "Australia", "Austria", 
  "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", 
  "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", 
  "Burundi", "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", 
  "China", "Colombia", "Comoros", "Congo", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czech Republic", 
  "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", 
  "Eritrea", "Estonia", "Eswatini", "Ethiopia", "Fiji", "Finland", "France", "Gabon", "Gambia", "Georgia", 
  "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guyana", "Haiti", "Honduras", "Hungary", 
  "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Jamaica", "Japan", "Jordan", 
  "Kazakhstan", "Kenya", "Kiribati", "Korea, North", "Korea, South", "Kuwait", "Kyrgyzstan", "Laos", "Latvia", 
  "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg", "Madagascar", "Malawi", 
  "Malaysia", "Maldives", "Mali", "Malta", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", 
  "Morocco", "Mozambique", "Myanmar", "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", 
  "Niger", "Nigeria", "Norway", "Oman", "Pakistan", "Palau", "Panama", "Papua New Guinea", "Paraguay", "Peru", 
  "Philippines", "Poland", "Portugal", "Qatar", "Romania", "Russia", "Rwanda", "Saint Kitts and Nevis", 
  "Saint Lucia", "Samoa", "San Marino", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", 
  "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "Spain", "Sri Lanka", 
  "Sudan", "Suriname", "Sweden", "Switzerland", "Syria", "Taiwan", "Tajikistan", "Tanzania", "Thailand", 
  "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu", "Uganda", "Ukraine", 
  "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan", "Vanuatu", "Vatican City", 
  "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe"
].sort();

const CITIES_BY_COUNTRY: Record<string, string[]> = {
  "Canada": ["Toronto", "Vancouver", "Montreal", "Ottawa", "Calgary", "Edmonton", "Quebec City", "Winnipeg"].sort(),
  "United States": ["New York", "Los Angeles", "Chicago", "Houston", "Phoenix", "Philadelphia", "San Antonio", "San Diego"].sort(),
  "United Kingdom": ["London", "Manchester", "Birmingham", "Glasgow", "Liverpool", "Leeds", "Sheffield", "Edinburgh"].sort(),
  "Australia": ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide", "Gold Coast", "Canberra", "Hobart"].sort(),
  "India": ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Ahmedabad", "Chennai", "Kolkata", "Surat"].sort(),
  "France": ["Paris", "Marseille", "Lyon", "Toulouse", "Nice", "Nantes", "Strasbourg", "Montpellier"].sort(),
  "Germany": ["Berlin", "Hamburg", "Munich", "Cologne", "Frankfurt", "Stuttgart", "Düsseldorf", "Leipzig"].sort(),
  "Japan": ["Tokyo", "Yokohama", "Osaka", "Nagoya", "Sapporo", "Fukuoka", "Kobe", "Kyoto"].sort(),
  "Brazil": ["São Paulo", "Rio de Janeiro", "Brasília", "Salvador", "Fortaleza", "Belo Horizonte", "Manaus", "Curitiba"].sort(),
  "United Arab Emirates": ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Al Ain", "Ras Al Khaimah"].sort(),
  // Default fallback for other countries
  "default": ["Central Capital", "Harbor City", "Mountain View", "Delta Region", "Northern Hub", "Southern Point"]
};

export default function SetupPage() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();

  const [step, setStep] = useState(1); // 1: Country, 2: City, 3: Connecting
  const [selection, setSelection] = useState({ country: "", city: "" });
  const [search, setSearch] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const currentList = useMemo(() => {
    let list: string[] = [];
    if (step === 1) {
      list = COUNTRIES;
    } else if (step === 2) {
      list = CITIES_BY_COUNTRY[selection.country] || CITIES_BY_COUNTRY["default"];
    }
    return list.filter(item => item.toLowerCase().includes(search.toLowerCase()));
  }, [step, selection.country, search]);

  const handleSelect = (item: string) => {
    if (step === 1) {
      setSelection({ ...selection, country: item, city: "" });
      setStep(2);
    } else if (step === 2) {
      setSelection({ ...selection, city: item });
      startConnection(item);
    }
    setSearch("");
  };

  const startConnection = async (city: string) => {
    setStep(3);
    // Simulate connection to nearest weather station
    setTimeout(async () => {
      if (!user) return;
      setIsSaving(true);
      try {
        await updateDoc(doc(db, "users", user.uid), {
          location: { country: selection.country, city }
        });
        toast({ title: "Connected!", description: `Linked to ${city} Nearest Weather Station.` });
        router.push("/studio");
      } catch (e) {
        toast({ variant: "destructive", title: "Connection Failed", description: "Could not link to terminal." });
        setStep(2);
      } finally {
        setIsSaving(false);
      }
    }, 4000);
  };

  if (authLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <div className="max-w-2xl w-full space-y-8">
        {step < 3 && (
          <>
            <div className="text-center space-y-2 animate-in fade-in duration-500">
              <h1 className="text-4xl font-bold font-headline">Now let's start</h1>
              <p className="text-muted-foreground">Select your {step === 1 ? "country" : "city"}</p>
            </div>

            <Card className="glass-morphism overflow-hidden">
              <CardHeader className="p-4 border-b border-border/50">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder={`Search ${step === 1 ? "countries" : "cities"}...`}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10 bg-background/20 border-border/50 focus:ring-primary"
                  />
                </div>
              </CardHeader>
              <CardContent className="max-h-[350px] overflow-y-auto p-2 space-y-1">
                {currentList.length > 0 ? (
                  currentList.map(item => (
                    <button
                      key={item}
                      onClick={() => handleSelect(item)}
                      className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-primary/10 hover:text-primary transition-all group text-left"
                    >
                      <div className="flex items-center gap-3">
                        <MapPin className="w-4 h-4 text-muted-foreground group-hover:text-primary" />
                        <span className="font-body text-sm">{item}</span>
                      </div>
                      <Check className="w-4 h-4 opacity-0 group-hover:opacity-100" />
                    </button>
                  ))
                ) : (
                  <div className="p-10 text-center text-muted-foreground font-body italic text-sm">No matches found in records</div>
                )}
              </CardContent>
            </Card>

            <div className="flex justify-center gap-3">
              {[1, 2].map(i => (
                <div key={i} className={`h-1.5 w-16 rounded-full transition-all duration-500 ${step >= i ? 'bg-primary' : 'bg-muted'}`} />
              ))}
            </div>
          </>
        )}

        {step === 3 && (
          <div className="text-center space-y-12 animate-in zoom-in fade-in duration-700">
            <div className="relative w-40 h-40 mx-auto">
              <div className="absolute inset-0 rounded-full bg-primary/10 animate-ping" />
              <div className="absolute inset-4 rounded-full bg-primary/20 animate-pulse" />
              <div className="relative z-10 w-full h-full rounded-full bg-card border-2 border-primary/50 flex flex-col items-center justify-center gap-2">
                <Radio className="w-12 h-12 text-primary animate-bounce" />
                <span className="text-[10px] uppercase font-headline tracking-widest text-primary">Scanning</span>
              </div>
            </div>
            
            <div className="space-y-6">
              <h2 className="text-3xl font-bold font-headline">Establishing Link...</h2>
              <div className="flex flex-col items-center gap-3 text-muted-foreground">
                <div className="flex items-center gap-3 text-sm font-body">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span>Connecting to {selection.city} Nearest Weather Station...</span>
                </div>
                <div className="flex items-center gap-3 text-sm font-body opacity-60">
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <span>Synchronizing Live Atmospheric Data...</span>
                </div>
              </div>
            </div>

            <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground font-headline">Secure Terminal Access Granted</p>
          </div>
        )}
      </div>
    </div>
  );
}
