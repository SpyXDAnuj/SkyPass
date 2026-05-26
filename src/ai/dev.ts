
import { config } from 'dotenv';
config();

import '@/ai/flows/generate-welcome-greeting.ts';
import '@/ai/flows/get-weather-report.ts';
import '@/ai/flows/send-verification-code.ts';
import '@/ai/flows/send-reset-code.ts';
import '@/ai/flows/send-support-email.ts';
import '@/ai/flows/handle-support-reply.ts';
import '@/ai/flows/automated-support-fix.ts';
import '@/ai/flows/send-ai-reply-email.ts';
