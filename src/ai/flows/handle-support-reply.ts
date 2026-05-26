'use server';
/**
 * @fileOverview A Genkit flow that acts as the "Brain" for support replies.
 * Updated for extreme brevity and simplified language.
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
      Analyze the message: "${input.userMessage}"
      
      CONSTRAINTS:
      1. ONLY answer SkyPass related queries.
      2. CRITICAL: Be extremely brief. Maximum 2 short sentences.
      3. USE EASY WORDS: Use normal, simple English words that everyone understands.
      4. DO NOT use technical words or jargon.
      5. Answer the user's question directly.
      
      User Email: ${input.userEmail}
      `,
      output: { schema: HandleSupportReplyOutputSchema }
    });
    
    return output!;
  }
);