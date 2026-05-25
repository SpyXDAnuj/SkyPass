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
    const charset = "0123456789";
    let code = "";
    for (let i = 0; i < 6; i++) {
      code += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    
    const { text: emailBody } = await ai.generate({
      prompt: `SkyPass Identity Sequence: ${code}. Write a 5-word high-tech security greeting.`,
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
        subject: "IDENTITY VERIFICATION: Authorization Required",
        text: `Your SkyPass verification sequence is: ${code}. ${emailBody}`,
        html: `
          <div style="font-family: 'Inter', sans-serif; padding: 40px; background: #05070a; color: #ffffff; max-width: 500px; margin: auto; border: 1px solid #1a1f26; border-radius: 24px; box-shadow: 0 50px 100px rgba(0,0,0,0.9);">
            <div style="text-align: center; margin-bottom: 40px;">
              <div style="display: inline-block; padding: 10px 20px; background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.4); border-radius: 100px; color: #3b82f6; font-size: 9px; font-weight: 900; letter-spacing: 4px; text-transform: uppercase;">
                Authorization Protocol 2.5
              </div>
              <h1 style="color: #ffffff; margin-top: 24px; font-size: 36px; font-weight: 900; letter-spacing: -2px; margin-bottom: 8px;">SkyPass</h1>
              <p style="color: #71717a; font-size: 13px; font-weight: 500;">${emailBody}</p>
            </div>
            
            <div style="background: #0a0e14; border: 1px solid #1a2333; padding: 40px; border-radius: 20px; text-align: center; margin-bottom: 32px; box-shadow: inset 0 0 40px rgba(59, 130, 246, 0.05);">
              <p style="color: #3b82f6; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 3px; margin-bottom: 16px; opacity: 0.8;">Verification Key</p>
              <div style="font-size: 52px; font-weight: 900; letter-spacing: 14px; color: #ffffff; font-family: 'Courier New', monospace; text-shadow: 0 0 20px rgba(59, 130, 246, 0.5);">
                ${code}
              </div>
            </div>

            <div style="padding: 20px; background: rgba(255, 255, 255, 0.02); border-radius: 16px; margin-bottom: 32px;">
              <p style="color: #52525b; font-size: 11px; line-height: 1.6; margin: 0; text-align: center;">
                This key is valid for a single synchronization attempt. If you did not initiate this handshake, please secure your terminal immediately.
              </p>
            </div>
            
            <div style="text-align: center; border-top: 1px solid #1a1f26; padding-top: 24px;">
              <p style="font-size: 8px; color: #3f3f46; text-transform: uppercase; font-weight: 900; letter-spacing: 3px;">
                AES-256 HIGH-ALTITUDE ENCRYPTION ACTIVE
              </p>
            </div>
          </div>
        `,
      });
      sentSuccessfully = true;
    } catch (e) {
      console.error("Email dispatch failure:", e);
    }

    return {
      success: sentSuccessfully,
      code,
      message: sentSuccessfully ? "Dispatched" : "Gateway Offline",
    };
  }
);
