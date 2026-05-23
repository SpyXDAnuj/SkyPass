
"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore } from "@/firebase";
import { doc, updateDoc } from "firebase/firestore";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Search, MapPin, Check, Loader2 } from "lucide-react";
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
        location: { country, city: "" }
      });
      toast({ title: "Setup Complete", description: `Primary region set to ${country}.` });
      router.push("/studio");
    } catch (e) {
      toast({ variant: "destructive", title: "Setup Failed", description: "Could not save location preference." });
    } finally {
      setIsSaving(false);
    }
  };

  if (authLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center space-y-2 animate-in fade-in duration-500">
          <h1 className="text-4xl font-bold font-headline">Now let's start</h1>
          <p className="text-muted-foreground">Select your country to begin</p>
        </div>

        <Card className="glass-morphism overflow-hidden">
          <CardHeader className="p-4 border-b border-border/50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search countries..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 bg-background/20 border-border/50 focus:ring-primary"
                disabled={isSaving}
              />
            </div>
          </CardHeader>
          <CardContent className="max-h-[400px] overflow-y-auto p-2 space-y-1">
            {isSaving ? (
              <div className="p-10 text-center flex flex-col items-center gap-4">
                <Loader2 className="animate-spin text-primary w-8 h-8" />
                <p className="text-xs uppercase tracking-widest text-muted-foreground">Synchronizing Profile...</p>
              </div>
            ) : filteredCountries.length > 0 ? (
              filteredCountries.map(country => (
                <button
                  key={country}
                  onClick={() => handleSelectCountry(country)}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-primary/10 hover:text-primary transition-all group text-left"
                >
                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-muted-foreground group-hover:text-primary" />
                    <span className="font-body text-sm">{country}</span>
                  </div>
                  <Check className="w-4 h-4 opacity-0 group-hover:opacity-100" />
                </button>
              ))
            ) : (
              <div className="p-10 text-center text-muted-foreground font-body italic text-sm">No countries found</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
