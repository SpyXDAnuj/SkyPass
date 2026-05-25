
'use server';
/**
 * @fileOverview A high-speed Genkit flow for custom password reset code generation and delivery.
 * 
 * - sendResetCode - Generates a 5-digit code and handles the delivery logic via Gmail with AI-generated body.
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
    const code = Math.floor(10000 + Math.random() * 90000).toString();
    
    // AI Generated Security Context
    const { text: securityWarning } = await ai.generate({
      prompt: `Generate a brief security warning for a password reset request at SkyPass. The tone should be serious and technical. Remind the user that this reset code is for their primary atmospheric access key.`,
    });

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'hakainshgames@gmail.com',
        pass: 'laic asnw hjzv hfng', 
      },
    });

    let sentSuccessfully = false;
    try {
      await transporter.sendMail({
        from: '"SkyPass Security" <hakainshgames@gmail.com>',
        to: input.email,
        subject: "Password Reset Sequence Required",
        text: `Your SkyPass reset sequence is: ${code}. ${securityWarning}`,
        html: `
          <div style="font-family: sans-serif; padding: 20px; background: #0a0c10; color: white; border-radius: 20px; max-width: 400px; margin: auto; border: 1px solid #333; box-shadow: 0 20px 50px rgba(0,0,0,0.5);">
            <div style="text-align: center; margin-bottom: 30px;">
              <div style="display: inline-block; padding: 15px; background: #3b82f6; border-radius: 15px; margin-bottom: 15px;">
                 <svg width="40" height="40" viewBox="0 0 24 24" fill="white"><path d="M13 10V3L4 14H11V21L20 10H13Z"/></svg>
              </div>
              <h2 style="color: white; margin: 0; font-size: 28px; letter-spacing: -1px;">SkyPass Security</h2>
              <p style="color: #3b82f6; font-size: 10px; text-transform: uppercase; letter-spacing: 3px; font-weight: bold; margin-top: 5px;">Security Protocol</p>
            </div>
            <p style="text-align: center; color: #a1a1aa; line-height: 1.6;">${securityWarning}</p>
            <div style="font-size: 38px; font-weight: 900; letter-spacing: 12px; background: rgba(59, 130, 246, 0.1); padding: 30px; text-align: center; border-radius: 15px; color: #3b82f6; border: 1px solid rgba(59, 130, 246, 0.3); margin: 30px 0; font-family: monospace;">
              ${code}
            </div>
            <div style="border-top: 1px solid #333; padding-top: 20px; text-align: center;">
              <p style="font-size: 11px; color: #71717a; margin: 0;">
                This sequence is valid for a single attempt.
              </p>
            </div>
          </div>
        `,
      });
      sentSuccessfully = true;
    } catch (e) {
      console.error("Email dispatch failed:", e);
    }

    return {
      success: sentSuccessfully,
      code,
      message: sentSuccessfully ? "Sequence dispatched." : "Dispatch failure.",
    };
  }
);
