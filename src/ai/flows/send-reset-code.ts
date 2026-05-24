
'use server';
/**
 * @fileOverview A high-speed Genkit flow for custom password reset code generation.
 * 
 * - sendResetCode - Generates a 5-digit code and simulates sending from hakainshgames@gmail.com.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SendResetCodeInputSchema = z.object({
  email: z.string().email(),
});
export type SendResetCodeInput = z.infer<typeof SendResetCodeInputSchema>;

const SendResetCodeOutputSchema = z.object({
  success: z.boolean(),
  code: z.string(),
  message: z.string(),
});
export type SendResetCodeOutput = z.infer<typeof SendResetCodeOutputSchema>;

export async function sendResetCode(input: SendResetCodeInput): Promise<SendResetCodeOutput> {
  return sendResetCodeFlow(input);
}

const sendResetCodeFlow = ai.defineFlow(
  {
    name: 'sendResetCodeFlow',
    inputSchema: SendResetCodeInputSchema,
    outputSchema: SendResetCodeOutputSchema,
  },
  async (input) => {
    // Immediate code generation for maximum speed
    const code = Math.floor(10000 + Math.random() * 90000).toString();
    
    // Minimalist AI call for ultra-fast "transmission confirmation"
    const { text } = await ai.generate({
      prompt: `Confirm transmission of reset code ${code} to ${input.email} from hakainshgames@gmail.com. Reply in 5 words or less.`,
      config: {
        maxOutputTokens: 20,
      }
    });

    return {
      success: true,
      code,
      message: text,
    };
  }
);
