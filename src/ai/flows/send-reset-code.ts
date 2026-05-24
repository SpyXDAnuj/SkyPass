
'use server';
/**
 * @fileOverview A high-speed Genkit flow for custom password reset code generation and delivery.
 * 
 * - sendResetCode - Generates a 5-digit code and handles the delivery logic via Gmail.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import nodemailer from 'nodemailer';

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
    
    // Setup transporter using the provided SkyPass App Password
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'hakainshgames@gmail.com',
        pass: process.env.GMAIL_APP_PASSWORD || 'laicasnwhjzvhfng', 
      },
    });

    let sentSuccessfully = false;
    try {
      await transporter.sendMail({
        from: '"SkyPass Security" <hakainshgames@gmail.com>',
        to: input.email,
        subject: "Your 5-Digit Reset Sequence",
        text: `Your password reset code is: ${code}. This code will deactivate after single use.`,
        html: `
          <div style="font-family: sans-serif; padding: 20px; background: #0a0c10; color: white; border-radius: 10px; max-width: 400px; margin: auto; border: 1px solid #333;">
            <div style="text-align: center; margin-bottom: 20px;">
              <h2 style="color: #3b82f6; margin: 0; font-size: 24px;">SkyPass Security</h2>
              <p style="color: #71717a; font-size: 12px; text-transform: uppercase; letter-spacing: 2px;">Atmospheric Authentication</p>
            </div>
            <p>Your password reset sequence has been generated. Use the code below to authorize your credential update:</p>
            <div style="font-size: 32px; font-weight: bold; letter-spacing: 10px; background: rgba(59, 130, 246, 0.1); padding: 20px; text-align: center; border-radius: 10px; color: #3b82f6; border: 1px dashed #3b82f6; margin: 20px 0;">
              ${code}
            </div>
            <p style="font-size: 11px; color: #71717a; text-align: center; margin-top: 20px;">
              This code is valid for a single attempt. If you did not initiate this request, secure your account immediately.
            </p>
          </div>
        `,
      });
      sentSuccessfully = true;
    } catch (e) {
      console.error("Email dispatch failed:", e);
    }

    // AI confirms the logic status for the UI response
    const { text } = await ai.generate({
      prompt: `Confirm the 5-digit sequence ${code} has been processed for ${input.email}. Reply with a brief, high-tech confirmation (max 5 words).`,
      config: {
        maxOutputTokens: 20,
      }
    });

    return {
      success: sentSuccessfully,
      code,
      message: text,
    };
  }
);
