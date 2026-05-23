
"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore } from "@/firebase";
import { doc, updateDoc } from "firebase/firestore";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Search, MapPin, Check, Loader2, Globe } from "lucide-react";
import { toast } from "@/hooks/use-toast";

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

export default function SetupPage() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const filteredCountries = useMemo(() => {
    return COUNTRIES.filter(country => country.toLowerCase().includes(search.toLowerCase()));
  }, [search]);

  const handleSelectCountry = async (country: string) => {
    if (!user || isSaving) return;
    setIsSaving(true);
    try {
      await updateDoc(doc(db, "users", user.uid), {
        location: { country }
      });
      router.push("/studio");
    } catch (e) {
      toast({ variant: "destructive", title: "Setup Error", description: "Could not initialize region data." });
      setIsSaving(false);
    }
  };

  if (authLoading) return <div className="h-screen flex items-center justify-center bg-background"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 selection:bg-primary/30">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center space-y-4 animate-in fade-in zoom-in duration-500">
          <div className="inline-flex p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary mb-2">
            <Globe className="w-8 h-8" />
          </div>
          <h1 className="text-4xl font-bold font-headline tracking-tight text-white">Region Selection</h1>
          <p className="text-muted-foreground font-body">Choose your target atmosphere to initialize the dashboard.</p>
        </div>

        <Card className="glass-morphism border-white/5 shadow-2xl">
          <CardHeader className="p-6 border-b border-white/5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search regions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 bg-black/20 border-white/10 focus:ring-primary h-12"
                disabled={isSaving}
              />
            </div>
          </CardHeader>
          <CardContent className="max-h-[380px] overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-primary/20">
            {isSaving ? (
              <div className="p-20 text-center flex flex-col items-center gap-6">
                <Loader2 className="animate-spin text-primary w-10 h-10" />
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-[0.3em] text-primary font-bold">Initializing Link</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Calibrating Atmospheric Sensors...</p>
                </div>
              </div>
            ) : filteredCountries.length > 0 ? (
              <div className="grid gap-1">
                {filteredCountries.map(country => (
                  <button
                    key={country}
                    onClick={() => handleSelectCountry(country)}
                    className="w-full flex items-center justify-between p-4 rounded-xl hover:bg-white/5 transition-all group text-left border border-transparent hover:border-white/10"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-lg bg-secondary/50 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                        <MapPin className="w-4 h-4 text-muted-foreground group-hover:text-primary" />
                      </div>
                      <span className="font-headline text-sm font-medium">{country}</span>
                    </div>
                    <Check className="w-4 h-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center text-muted-foreground font-body italic text-sm">No regions detected in database</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
