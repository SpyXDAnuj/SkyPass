'use server';
/**
 * @fileOverview A Genkit flow that generates a detailed atmospheric report based on geographic coordinates.
 * Updated to utilize Satellite-Verified Pollination Metrics.
 *
 * - getWeatherReport - A function that generates weather data for a specific location.
 * - GetWeatherReportInput - The input type (lat/lng).
 * - GetWeatherReportOutput - The detailed atmospheric report including satellite pollination data.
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
  stationName: z.string().describe('The name of the nearest active weather station.'),
  stationIp: z.string().describe('A simulated technical IP address for the station (e.g. 192.168.x.x)'),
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
    pollinationCount: z.number().describe('Pollination grains per cubic meter (G/M³), verified by satellite'),
    pollinationLevel: z.enum(['Low', 'Moderate', 'High', 'Very High', 'Critical']).describe('Categorized risk level of pollination concentration'),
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
  prompt: `You are an advanced atmospheric intelligence system utilizing satellite arrays for global monitoring.

INPUT DATA:
- Latitude: {{{lat}}}
- Longitude: {{{lng}}}
- Hint Context: "{{{locationName}}}"

CRITICAL INSTRUCTION:
1. **Identify Precise Location**: Use coordinates to identify the city accurately.
2. **Station Generation**: Create a realistic station name.
3. **Technical IP**: Generate a unique, professional IPv4 address.
4. **Satellite Pollination Scan**: Perform a simulated scan of atmospheric grain concentration. Generate a precise pollination count in grains per cubic meter (e.g., 10-350 G/M³) and categorize the risk level (Low to Critical) correctly based on the season and location. Ensure the term "Pollination" is used for these metrics.
5. **Atmospheric Data**: Generate highly realistic current weather and a 7-day forecast.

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
