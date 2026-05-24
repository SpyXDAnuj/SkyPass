
'use server';
/**
 * @fileOverview A fast Genkit flow for custom password reset code generation.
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
    // Immediate code generation for speed
    const code = Math.floor(10000 + Math.random() * 90000).toString();
    
    const { text } = await ai.generate({
      prompt: `Fast Action Required:
      The user ${input.email} requested a password reset. 
      Simulate sending the code ${code} from "hakainshgames@gmail.com" immediately.
      Respond with a very brief confirmation message that the transmission is complete.`,
      config: {
        maxOutputTokens: 100, // Keep it short and fast
      }
    });

    return {
      success: true,
      code,
      message: text,
    };
  }
);
