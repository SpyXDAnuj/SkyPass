
"use client";

import { useEffect, useState } from "react";
import { generateWelcomeGreeting } from "@/ai/flows/generate-welcome-greeting";
import { Cloud, Sun, CloudRain, Snowflake } from "lucide-react";

export function AtmosphericGreeting() {
  const [greeting, setGreeting] = useState<string>("Welcome back to the skies.");
  const [weatherType, setWeatherType] = useState<string>("sunny");

  useEffect(() => {
    async function loadGreeting() {
      try {
        // In a real app, these would come from a geolocation/weather API
        const mockWeather = {
          userName: "Aviator",
          currentWeather: "partly cloudy",
          temperature: 22
        };
        const result = await generateWelcomeGreeting(mockWeather);
        setGreeting(result.greeting);
        setWeatherType("cloudy");
      } catch (error) {
        console.error("Failed to load greeting", error);
      }
    }
    loadGreeting();
  }, []);

  const WeatherIcon = () => {
    switch (weatherType) {
      case "sunny": return <Sun className="w-6 h-6 text-accent" />;
      case "rainy": return <CloudRain className="w-6 h-6 text-primary" />;
      case "snowy": return <Snowflake className="w-6 h-6 text-white" />;
      default: return <Cloud className="w-6 h-6 text-accent" />;
    }
  };

  return (
    <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-top-4 duration-1000">
      <div className="flex items-center gap-3">
        <WeatherIcon />
        <span className="text-sm font-medium uppercase tracking-[0.2em] text-accent/80 font-headline">Atmosphere Status</span>
      </div>
      <h1 className="text-4xl md:text-5xl font-bold font-headline leading-tight">
        {greeting}
      </h1>
    </div>
  );
}
