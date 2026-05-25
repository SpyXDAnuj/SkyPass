
'use server';
/**
 * @fileOverview A high-speed Genkit flow for 6-digit numeric verification code generation and delivery.
 * 
 * - sendVerificationCode - Generates a 6-digit numeric code and handles the delivery logic.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import nodemailer from 'nodemailer';

const SendVerificationCodeInputSchema = z.object({
  email: z.string().email(),
});
export type SendVerificationCodeInput = z.infer<typeof SendVerificationCodeInputSchema>;

const SendVerificationCodeOutputSchema = z.object({
  success: z.boolean(),
  code: z.string(),
  message: z.string(),
});
export type SendVerificationCodeOutput = z.infer<typeof SendVerificationCodeOutputSchema>;

export async function sendVerificationCode(input: SendVerificationCodeInput): Promise<SendVerificationCodeOutput> {
  return sendVerificationCodeFlow(input);
}

const sendVerificationCodeFlow = ai.defineFlow(
  {
    name: 'sendVerificationCodeFlow',
    inputSchema: SendVerificationCodeInputSchema,
    outputSchema: SendVerificationCodeOutputSchema,
  },
  async (input) => {
    // Generate 6-digit numeric code
    const charset = "0123456789";
    let code = "";
    for (let i = 0; i < 6; i++) {
      code += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    
    // Ultra-short AI prompt for speed
    const { text: emailBody } = await ai.generate({
      prompt: `SkyPass Identity Sequence: ${code}. Write a 5-word high-tech greeting.`,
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
        subject: "Identity Verification Required",
        text: `Your SkyPass verification sequence is: ${code}. ${emailBody}`,
        html: `
          <div style="font-family: 'Space Grotesk', sans-serif; padding: 40px; background: #07090d; color: #ffffff; max-width: 500px; margin: auto; border: 1px solid #1a1f26; border-radius: 32px; box-shadow: 0 40px 100px rgba(0,0,0,0.8);">
            <div style="text-align: center; margin-bottom: 40px;">
              <div style="display: inline-block; padding: 12px 24px; background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.3); border-radius: 100px; color: #3b82f6; font-size: 10px; font-weight: 900; letter-spacing: 4px; text-transform: uppercase;">
                Security Node Active
              </div>
              <h2 style="color: #ffffff; margin-top: 24px; font-size: 32px; font-weight: 900; letter-spacing: -1px;">SkyPass</h2>
              <p style="color: #71717a; font-size: 14px; margin-top: 8px;">${emailBody}</p>
            </div>
            
            <div style="background: #0a0e14; border: 1px solid #1a1f26; padding: 40px; border-radius: 24px; text-align: center; margin-bottom: 32px;">
              <p style="color: #71717a; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 16px;">Authorization Key</p>
              <div style="font-size: 48px; font-weight: 900; letter-spacing: 12px; color: #3b82f6; font-family: monospace;">
                ${code}
              </div>
            </div>

            <p style="text-align: center; color: #52525b; font-size: 12px; line-height: 1.6;">
              This sequence is valid for a single synchronization. If you did not request this link, please ignore this broadcast.
            </p>
            
            <div style="margin-top: 40px; border-top: 1px solid #1a1f26; padding-top: 24px; text-align: center;">
              <p style="font-size: 9px; color: #3f3f46; text-transform: uppercase; font-weight: 900; letter-spacing: 2px;">
                Atmospheric Protocol 2.5-FLASH
              </p>
            </div>
          </div>
        `,
      });
      sentSuccessfully = true;
    } catch (e) {
      // Log failure locally if needed
    }

    return {
      success: sentSuccessfully,
      code,
      message: sentSuccessfully ? "Dispatched" : "Failure",
    };
  }
);
