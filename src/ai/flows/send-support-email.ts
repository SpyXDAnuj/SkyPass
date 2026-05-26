'use server';
/**
 * @fileOverview A Genkit flow for sending support tickets via email with AI-generated responses.
 * Updated for extreme brevity and simplified language.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import nodemailer from 'nodemailer';

const SendSupportEmailInputSchema = z.object({
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email(),
  supportType: z.enum(['bug', 'glitch', 'login-problem', 'weather-problem', 'ask-question']),
  description: z.string().optional(),
});
export type SendSupportEmailInput = z.infer<typeof SendSupportEmailInputSchema>;

const SendSupportEmailOutputSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  aiGeneratedResponse: z.string(),
});
export type SendSupportEmailOutput = z.infer<typeof SendSupportEmailOutputSchema>;

export async function sendSupportEmail(input: SendSupportEmailInput): Promise<SendSupportEmailOutput> {
  return sendSupportEmailFlow(input);
}

const sendSupportEmailFlow = ai.defineFlow(
  {
    name: 'sendSupportEmailFlow',
    inputSchema: SendSupportEmailInputSchema,
    outputSchema: SendSupportEmailOutputSchema,
  },
  async (input) => {
    // AI Generates brief, easy content
    const { text: aiResponse } = await ai.generate({
      prompt: `You are the SkyPass Support Dispatcher.
      User ${input.firstName} submitted a report.
      Type: ${input.supportType}
      Details: "${input.description || 'No details provided'}"

      CORE PROTOCOL:
      1. CRITICAL: Be extremely concise. Use no more than 3 short lines.
      2. Use "Easy Words" only. Explain like I'm a beginner.
      3. If 'ask-question', answer directly. Otherwise, just confirm we are checking.
      4. Avoid technical jargon. Keep the futuristic SkyPass tone but keep it very short.
      `,
    });

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'hakainshgames@gmail.com',
        pass: 'laic asnw hjzv hfng', 
      },
    });

    const typeLabels = {
      'bug': 'System Bug',
      'glitch': 'Visual Glitch',
      'login-problem': 'Authentication Issue',
      'weather-problem': 'Atmospheric Telemetry Error',
      'ask-question': 'General Inquiry'
    };

    let sentSuccessfully = false;
    try {
      await transporter.sendMail({
        from: '"SkyPass Support" <hakainshgames@gmail.com>',
        to: input.email,
        subject: `[SkyPass Node] ${typeLabels[input.supportType]} Identified`,
        text: aiResponse,
        html: `
          <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; background: #07090d; color: #ffffff; max-width: 600px; margin: auto; border: 1px solid #1a1f26; border-radius: 32px; box-shadow: 0 40px 100px rgba(0,0,0,0.8);">
            <div style="text-align: center; margin-bottom: 40px;">
              <div style="display: inline-block; padding: 12px 24px; background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.3); border-radius: 100px; color: #3b82f6; font-size: 10px; font-weight: 900; letter-spacing: 4px; text-transform: uppercase;">
                Support Link Established
              </div>
              <h1 style="color: #ffffff; margin-top: 24px; font-size: 32px; font-weight: 900; letter-spacing: -1px; margin-bottom: 0;">SkyPass</h1>
              <p style="color: #71717a; font-size: 12px; margin-top: 8px; font-style: italic;">"Simple. Intelligent. Atmospheric."</p>
            </div>
            
            <p style="color: #a1a1aa; font-size: 16px; line-height: 1.6;">Hello <strong>${input.firstName}</strong>,</p>
            
            <div style="background: #0a0e14; border: 1px solid #1a1f26; padding: 32px; border-radius: 24px; margin: 32px 0; position: relative; overflow: hidden;">
               <div style="position: absolute; top: 0; left: 0; width: 4px; height: 100%; background: #3b82f6;"></div>
               <p style="color: #ffffff; font-size: 15px; line-height: 1.6; margin: 0; white-space: pre-wrap;">${aiResponse}</p>
            </div>

            <div style="padding: 20px; background: rgba(59, 130, 246, 0.05); border-radius: 16px; margin-bottom: 32px; text-align: center;">
              <p style="color: #52525b; font-size: 11px; line-height: 1.6; margin: 0;">
                ${input.supportType === 'ask-question' ? 'Reply to this email if you need more simple help.' : 'Our AI is scanning your terminal now.'}
              </p>
            </div>
            
            <div style="text-align: center; border-top: 1px solid #1a1f26; padding-top: 24px;">
              <p style="font-size: 9px; color: #3f3f46; text-transform: uppercase; font-weight: 900; letter-spacing: 3px;">
                Secure Dispatch Node • v2.5.0
              </p>
            </div>
          </div>
        `,
      });
      sentSuccessfully = true;
    } catch (e) {
      console.error("Support dispatch failed:", e);
    }

    return {
      success: sentSuccessfully,
      message: sentSuccessfully ? "Report dispatched." : "Communication link failure.",
      aiGeneratedResponse: aiResponse || "AI analysis initiated.",
    };
  }
);