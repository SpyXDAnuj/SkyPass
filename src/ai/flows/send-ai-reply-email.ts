
'use server';
/**
 * @fileOverview A Genkit flow for sending follow-up AI replies via email.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import nodemailer from 'nodemailer';

const SendAiReplyEmailInputSchema = z.object({
  email: z.string().email(),
  firstName: z.string(),
  reply: z.string(),
});
export type SendAiReplyEmailInput = z.infer<typeof SendAiReplyEmailInputSchema>;

const SendAiReplyEmailOutputSchema = z.object({
  success: z.boolean(),
});
export type SendAiReplyEmailOutput = z.infer<typeof SendAiReplyEmailOutputSchema>;

export async function sendAiReplyEmail(input: SendAiReplyEmailInput): Promise<SendAiReplyEmailOutput> {
  return sendAiReplyEmailFlow(input);
}

const sendAiReplyEmailFlow = ai.defineFlow(
  {
    name: 'sendAiReplyEmailFlow',
    inputSchema: SendAiReplyEmailInputSchema,
    outputSchema: SendAiReplyEmailOutputSchema,
  },
  async (input) => {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'hakainshgames@gmail.com',
        pass: 'laic asnw hjzv hfng', 
      },
    });

    try {
      await transporter.sendMail({
        from: '"SkyPass Support" <hakainshgames@gmail.com>',
        to: input.email,
        subject: `[SkyPass Node] AI Response`,
        html: `
          <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; background: #07090d; color: #ffffff; max-width: 600px; margin: auto; border: 1px solid #1a1f26; border-radius: 32px; box-shadow: 0 40px 100px rgba(0,0,0,0.8);">
            <div style="text-align: center; margin-bottom: 40px;">
              <h1 style="color: #ffffff; margin-top: 24px; font-size: 32px; font-weight: 900; letter-spacing: -1px; margin-bottom: 0;">SkyPass</h1>
              <p style="color: #71717a; font-size: 12px; margin-top: 8px; font-style: italic;">"Simple. Intelligent. Atmospheric."</p>
            </div>
            
            <p style="color: #a1a1aa; font-size: 16px; line-height: 1.6;">Hello <strong>${input.firstName}</strong>,</p>
            
            <div style="background: #0a0e14; border: 1px solid #1a1f26; padding: 32px; border-radius: 24px; margin: 32px 0; position: relative; overflow: hidden;">
               <div style="position: absolute; top: 0; left: 0; width: 4px; height: 100%; background: #3b82f6;"></div>
               <p style="color: #ffffff; font-size: 15px; line-height: 1.6; margin: 0; white-space: pre-wrap;">${input.reply}</p>
            </div>

            <p style="text-align: center; color: #52525b; font-size: 11px; line-height: 1.6;">
              This reply was generated using easy-to-understand English by the SkyPass Support Intelligence.
            </p>
            
            <div style="text-align: center; border-top: 1px solid #1a1f26; padding-top: 24px; margin-top: 40px;">
              <p style="font-size: 9px; color: #3f3f46; text-transform: uppercase; font-weight: 900; letter-spacing: 3px;">
                Secure Dispatch Node • v2.5.0
              </p>
            </div>
          </div>
        `,
      });
      return { success: true };
    } catch (e) {
      console.error("AI Reply Email failed:", e);
      return { success: false };
    }
  }
);
