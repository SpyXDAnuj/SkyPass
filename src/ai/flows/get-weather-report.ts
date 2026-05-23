'use server';
/**
 * @fileOverview A Genkit flow that generates a detailed atmospheric report based on geographic coordinates.
 *
 * - getWeatherReport - A function that generates weather data for a specific location.
 * - GetWeatherReportInput - The input type (lat/lng).
 * - GetWeatherReportOutput - The detailed atmospheric report including nearest weather station.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetWeatherReportInputSchema = z.object({
  lat: z.number().optional(),
  lng: z.number().optional(),
  locationName: z.string().optional().describe('Fallback location name if coordinates are missing'),
});
export type GetWeatherReportInput = z.infer<typeof GetWeatherReportInputSchema>;

const ForecastItemSchema = z.object({
  day: z.string(),
  temp: z.number(),
  condition: z.string(),
  emoji: z.string(),
});

const GetWeatherReportOutputSchema = z.object({
  locationName: z.string().describe('The identified city or region name.'),
  stationName: z.string().describe('The name of the nearest active weather station or satellite node.'),
  current: z.object({
    temp: z.number(),
    condition: z.string(),
    humidity: z.number(),
    windSpeed: z.number(),
    pressure: z.number(),
    visibility: z.number(),
    uvIndex: z.number(),
    airQuality: z.number(),
    cloudDensity: z.number(),
    sunrise: z.string(),
    sunset: z.string(),
  }),
  forecast: z.array(ForecastItemSchema).length(7),
});
export type GetWeatherReportOutput = z.infer<typeof GetWeatherReportOutputSchema>;

export async function getWeatherReport(input: GetWeatherReportInput): Promise<GetWeatherReportOutput> {
  return getWeatherReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getWeatherReportPrompt',
  input: {schema: GetWeatherReportInputSchema},
  output: {schema: GetWeatherReportOutputSchema},
  prompt: `You are an advanced atmospheric intelligence system. 
Based on the provided coordinates (Lat: {{{lat}}}, Lng: {{{lng}}}) or location name "{{{locationName}}}", generate a highly realistic current weather report and a 7-day forecast.

Even if you don't have access to a real-time API, use your internal knowledge of global climate patterns to provide plausible, consistent data for this specific location.

Station Name Generation:
- Create a professional name for the nearest weather station. 
- Example format: "MET-Station [City Name] Alpha-4" or "[Region] Atmospheric Node 7".

Requirements for Emojis:
- Sunny: ☀️
- Clouds: ☁️
- Rain: ⛈️

Ensure the forecast includes the next 7 days starting from today.`,
});

const getWeatherReportFlow = ai.defineFlow(
  {
    name: 'getWeatherReportFlow',
    inputSchema: GetWeatherReportInputSchema,
    outputSchema: GetWeatherReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
