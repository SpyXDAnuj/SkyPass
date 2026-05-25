
'use server';
/**
 * @fileOverview A high-speed Genkit flow for custom password reset code generation and delivery.
 * 
 * - sendResetCode - Generates a 5-digit numeric code and handles the delivery logic.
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
    // Generate 5-digit numeric code
    const charset = "0123456789";
    let code = "";
    for (let i = 0; i < 5; i++) {
      code += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    
    const { text: securityWarning } = await ai.generate({
      prompt: `Write a 6-word security warning for a password reset. Sequence: ${code}`,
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
          <div style="font-family: 'Space Grotesk', sans-serif; padding: 40px; background: #07090d; color: #ffffff; max-width: 500px; margin: auto; border: 1px solid #1a1f26; border-radius: 32px; box-shadow: 0 40px 100px rgba(0,0,0,0.8);">
            <div style="text-align: center; margin-bottom: 40px;">
              <div style="display: inline-block; padding: 12px 24px; background: rgba(168, 85, 247, 0.1); border: 1px solid rgba(168, 85, 247, 0.3); border-radius: 100px; color: #a855f7; font-size: 10px; font-weight: 900; letter-spacing: 4px; text-transform: uppercase;">
                Account Recovery Mode
              </div>
              <h2 style="color: #ffffff; margin-top: 24px; font-size: 32px; font-weight: 900; letter-spacing: -1px;">SkyPass</h2>
              <p style="color: #71717a; font-size: 14px; margin-top: 8px; font-style: italic;">"${securityWarning}"</p>
            </div>
            
            <div style="background: #0a0e14; border: 1px solid #1a1f26; padding: 40px; border-radius: 24px; text-align: center; margin-bottom: 32px;">
              <p style="color: #71717a; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 16px;">Reset Sequence</p>
              <div style="font-size: 48px; font-weight: 900; letter-spacing: 12px; color: #a855f7; font-family: monospace;">
                ${code}
              </div>
            </div>

            <p style="text-align: center; color: #52525b; font-size: 12px; line-height: 1.6;">
              Please enter this sequence into the reset terminal to finalize your new credentials.
            </p>
            
            <div style="margin-top: 40px; border-top: 1px solid #1a1f26; padding-top: 24px; text-align: center;">
              <p style="font-size: 9px; color: #3f3f46; text-transform: uppercase; font-weight: 900; letter-spacing: 2px;">
                Identity Protocol v2.5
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
