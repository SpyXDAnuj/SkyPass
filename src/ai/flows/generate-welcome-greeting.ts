'use server';
/**
 * @fileOverview A Genkit flow that generates a personalized, weather-themed welcome greeting.
 *
 * - generateWelcomeGreeting - A function that generates a welcome greeting for the login page.
 * - GenerateWelcomeGreetingInput - The input type for the generateWelcomeGreeting function.
 * - GenerateWelcomeGreetingOutput - The return type for the generateWelcomeGreeting function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateWelcomeGreetingInputSchema = z.object({
  userName: z.string().describe('The name of the user to personalize the greeting.'),
  currentWeather: z
    .string()
    .describe('A brief description of the current weather conditions, e.g., "sunny", "cloudy", "rainy".'),
  temperature: z.number().describe('The current temperature in Celsius.'),
});
export type GenerateWelcomeGreetingInput = z.infer<typeof GenerateWelcomeGreetingInputSchema>;

const GenerateWelcomeGreetingOutputSchema = z.object({
  greeting: z.string().describe('A personalized, weather-themed welcome greeting.'),
});
export type GenerateWelcomeGreetingOutput = z.infer<typeof GenerateWelcomeGreetingOutputSchema>;

export async function generateWelcomeGreeting(
  input: GenerateWelcomeGreetingInput
): Promise<GenerateWelcomeGreetingOutput> {
  return generateWelcomeGreetingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateWelcomeGreetingPrompt',
  input: {schema: GenerateWelcomeGreetingInputSchema},
  output: {schema: GenerateWelcomeGreetingOutputSchema},
  prompt: `You are an AI assistant designed to create engaging and personalized welcome greetings for a weather app. Your goal is to make the user feel excited and informed about the weather right from the login screen.

Create a concise, weather-themed welcome greeting for the user.
Make sure to include the user's name and a reference to the current weather and temperature.

Example: "Welcome, Jane! The sun is shining brightly today at 25°C. Let's explore the skies together!"

User's Name: {{{userName}}}
Current Weather: {{{currentWeather}}}
Current Temperature: {{{temperature}}}°C

Greeting:`,
});

const generateWelcomeGreetingFlow = ai.defineFlow(
  {
    name: 'generateWelcomeGreetingFlow',
    inputSchema: GenerateWelcomeGreetingInputSchema,
    outputSchema: GenerateWelcomeGreetingOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
