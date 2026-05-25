
'use server';
/**
 * @fileOverview A Genkit flow that acts as the "Brain" for support replies.
 * 
 * - handleSupportReply - Analyzes a user reply and generates an answer if it's website-related.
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
      2. If the user asks about anything else (e.g., cooking, unrelated politics, etc.), set isRelated to false and explain politely that your sensors are only calibrated for atmospheric data and SkyPass support.
      3. Maintain a high-tech, futuristic "SkyPass" brand voice.
      
      User Email: ${input.userEmail}
      `,
      output: { schema: HandleSupportReplyOutputSchema }
    });
    
    return output!;
  }
);
