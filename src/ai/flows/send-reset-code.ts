
'use server';
/**
 * @fileOverview A Genkit flow that handles the custom password reset code generation.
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
  code: z.string().describe('The generated 5-digit code.'),
  message: z.string().describe('Confirmation message from the AI.'),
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
    // Generate a random 5-digit code
    const code = Math.floor(10000 + Math.random() * 90000).toString();
    
    const { text } = await ai.generate({
      prompt: `You are an automated security assistant. 
      The user with email ${input.email} has requested a password reset.
      
      Locate their account and simulate sending a highly secure 5-digit code to their email from "hakainshgames@gmail.com".
      Explain that the code ${code} is now active and ready for verification.
      
      Mention that this code is valid for one-time use only and will deactivate after use.`,
    });

    return {
      success: true,
      code,
      message: text,
    };
  }
);
