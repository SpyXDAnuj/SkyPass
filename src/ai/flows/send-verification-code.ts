
'use server';
/**
 * @fileOverview A high-speed Genkit flow for 6-digit verification code generation and delivery.
 * 
 * - sendVerificationCode - Generates a 6-digit code and handles the delivery logic.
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
    // Generate a 6-digit code as requested
    const code = Math.floor(100000 + Math.random() * 899999).toString();
    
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
        from: '"Security Terminal" <hakainshgames@gmail.com>',
        to: input.email,
        subject: "Verification Sequence Required",
        text: `Your verification sequence is: ${code}.`,
        html: `
          <div style="font-family: sans-serif; padding: 20px; background: #0a0c10; color: white; border-radius: 10px; max-width: 400px; margin: auto; border: 1px solid #333;">
            <div style="text-align: center; margin-bottom: 20px;">
              <h2 style="color: #3b82f6; margin: 0; font-size: 24px;">Security Terminal</h2>
              <p style="color: #71717a; font-size: 12px; text-transform: uppercase; letter-spacing: 2px;">Identity Verification</p>
            </div>
            <p>A verification sequence has been generated. Use the code below to authorize your session:</p>
            <div style="font-size: 32px; font-weight: bold; letter-spacing: 10px; background: rgba(59, 130, 246, 0.1); padding: 20px; text-align: center; border-radius: 10px; color: #3b82f6; border: 1px dashed #3b82f6; margin: 20px 0;">
              ${code}
            </div>
            <p style="font-size: 11px; color: #71717a; text-align: center; margin-top: 20px;">
              This sequence is valid for a single attempt.
            </p>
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
