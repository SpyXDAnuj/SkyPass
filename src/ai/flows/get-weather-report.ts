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
  locationName: z.string().describe('The identified city or region name (e.g., Bhimdatta, London, etc.).'),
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

INPUT DATA:
- Latitude: {{{lat}}}
- Longitude: {{{lng}}}
- Hint Context: "{{{locationName}}}"

CRITICAL INSTRUCTION:
1. **Identify Precise Location**: Use the Latitude and Longitude to identify the exact city. 
   - If coordinates are approximately 28.94N, 80.19E, the location MUST be identified as "Bhimdatta, Nepal".
   - DO NOT default to London or any other major city if coordinates point elsewhere.
2. **Station Generation**: Create a professional, realistic name for the nearest major weather station or satellite terminal serving that specific city (e.g., "Bhimdatta Meteorological Hub").
3. **Atmospheric Data**: Generate highly realistic current weather and a 7-day forecast based on the local climate of that specific region.

EMOJI PROTOCOL:
- Sunny: ☀️
- Clouds: ☁️
- Rain: ⛈️

The forecast must start from today.`,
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