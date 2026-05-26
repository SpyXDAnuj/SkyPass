
'use server';
/**
 * @fileOverview A Genkit flow that acts as the "Brain" for support replies.
 * Updated to use "Easy Words" and simplified explanations.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const HandleSupportReplyInputSchema = z.object({
  userEmail: z.string().email(),
  userMessage: z.string(),
  conversationHistory: z.array(z.object({
    role: z.string(),
    content: z.string()
  })).optional(),
});
export type HandleSupportReplyInput = z.infer<typeof HandleSupportReplyInputSchema>;

const HandleSupportReplyOutputSchema = z.object({
  isRelated: z.boolean().describe('Whether the query is related to SkyPass or the website.'),
  reply: z.string().describe('The AI-generated answer or a polite refusal if unrelated.'),
});
export type HandleSupportReplyOutput = z.infer<typeof HandleSupportReplyOutputSchema>;

export async function handleSupportReply(input: HandleSupportReplyInput): Promise<HandleSupportReplyOutput> {
  return handleSupportReplyFlow(input);
}

const handleSupportReplyFlow = ai.defineFlow(
  {
    name: 'handleSupportReplyFlow',
    inputSchema: HandleSupportReplyInputSchema,
    outputSchema: HandleSupportReplyOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      prompt: `You are the SkyPass Support Intelligence. 
      Analyze the following user message: "${input.userMessage}"
      
      CONSTRAINTS:
      1. ONLY answer if the query is related to SkyPass, weather telemetry, satellite maps, login issues, or password resets.
      2. CRITICAL: Use "Easy Words". Avoid heavy technical jargon. Explain how things work simply so anyone can understand.
      3. Maintain a high-tech, futuristic "SkyPass" brand voice, but be very friendly and helpful.
      4. If unrelated, politely explain that your sensors only track atmospheric data.
      
      User Email: ${input.userEmail}
      `,
      output: { schema: HandleSupportReplyOutputSchema }
    });
    
    return output!;
  }
);
