
'use server';
/**
 * @fileOverview A high-speed Genkit flow for 6-character alphanumeric verification code generation and delivery.
 * 
 * - sendVerificationCode - Generates a 6-char alphanumeric code and handles the delivery logic.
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
    // Generate 6-character alphanumeric code
    const charset = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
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
          <div style="font-family: sans-serif; padding: 20px; background: #0a0c10; color: white; border-radius: 20px; max-width: 400px; margin: auto; border: 1px solid #333;">
            <div style="text-align: center; margin-bottom: 20px;">
              <h2 style="color: white; margin: 0; font-size: 24px;">SkyPass Security</h2>
            </div>
            <p style="text-align: center; color: #a1a1aa;">${emailBody}</p>
            <div style="font-size: 32px; font-weight: 900; letter-spacing: 10px; background: rgba(59, 130, 246, 0.1); padding: 20px; text-align: center; border-radius: 15px; color: #3b82f6; border: 1px solid rgba(59, 130, 246, 0.3); margin: 20px 0; font-family: monospace;">
              ${code}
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
