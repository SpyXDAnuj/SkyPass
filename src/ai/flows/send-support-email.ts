
'use server';
/**
 * @fileOverview A Genkit flow for sending support tickets via email with AI-generated responses.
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
    // AI Generates context-aware content
    const { text: aiResponse } = await ai.generate({
      prompt: `You are the SkyPass Support Dispatcher.
      User ${input.firstName} submitted a report.
      Type: ${input.supportType}
      Details: "${input.description || 'No details provided'}"

      CORE PROTOCOL:
      1. If the type is 'ask-question', provide a detailed, helpful, and technical answer to their query using a futuristic brand voice.
      2. For ALL OTHER TYPES (bug, glitch, etc.), do NOT provide a direct answer. Instead, generate a formal Ticket Receipt. Assure them that a specialized Repair AI is currently analyzing their terminal's coordinates and telemetry. Use high-tech terms like "Atmospheric Node Sync" or "Satellite Packet Calibration".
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
        subject: `Ticket Received: ${typeLabels[input.supportType]}`,
        text: aiResponse,
        html: `
          <div style="font-family: sans-serif; padding: 20px; background: #0a0c10; color: white; border-radius: 20px; max-width: 400px; margin: auto; border: 1px solid #333; box-shadow: 0 20px 50px rgba(0,0,0,0.5);">
            <div style="text-align: center; margin-bottom: 30px;">
              <div style="display: inline-block; padding: 15px; background: #3b82f6; border-radius: 15px; margin-bottom: 15px;">
                 <svg width="40" height="40" viewBox="0 0 24 24" fill="white"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
              </div>
              <h2 style="color: white; margin: 0; font-size: 28px; letter-spacing: -1px;">SkyPass Support</h2>
              <p style="color: #3b82f6; font-size: 10px; text-transform: uppercase; letter-spacing: 3px; font-weight: bold; margin-top: 5px;">Case Dispatch Confirmation</p>
            </div>
            <p style="text-align: center; color: #a1a1aa; line-height: 1.6;">Hello <strong>${input.firstName}</strong>,</p>
            <div style="background: rgba(59, 130, 246, 0.1); padding: 15px; border-radius: 15px; color: #3b82f6; border: 1px solid rgba(59, 130, 246, 0.3); margin: 20px 0; font-size: 13px; line-height: 1.5;">
              ${aiResponse}
            </div>
            <div style="border-top: 1px solid #333; padding-top: 20px; text-align: center;">
              <p style="font-size: 11px; color: #71717a; margin: 0;">
                ${input.supportType === 'ask-question' ? 'Reply to this message via the SkyPass Live Terminal for AI-powered diagnostics.' : 'Our specialized AI repair agents are now processing your request.'}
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
