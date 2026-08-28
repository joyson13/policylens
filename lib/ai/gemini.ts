import { GoogleGenerativeAI } from '@google/generative-ai';
import { z } from 'zod';
import type { PolicyChange } from '@/lib/types';

const responseSchema = z.object({
  changes: z.array(z.object({
    title: z.string(),
    changeType: z.enum(['added', 'removed', 'modified']),
    plainEnglish: z.string(),
    beforeMeaning: z.string(),
    afterMeaning: z.string(),
    whyItMatters: z.string(),
    affectedGroups: z.array(z.string()),
    impactScore: z.number().min(1).max(10),
    impactLevel: z.enum(['low', 'medium', 'high', 'critical']),
    confidence: z.number().min(0).max(1),
    category: z.string(),
    userAction: z.string().optional(),
    before: z.string(),
    after: z.string(),
  })),
});

export async function analyzePolicyChanges(changedSections: PolicyChange[]): Promise<PolicyChange[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not configured');
  const model = new GoogleGenerativeAI(apiKey).getGenerativeModel({ model: 'gemini-1.5-flash' });
  const prompt = `You analyze policy differences for ordinary people. Use only the supplied previous wording, new wording, and deterministic diff. Never invent legal effects or give legal advice. Explain textual changes, practical effects, and uncertainty clearly. Keep grammar-only changes low impact. Return JSON only matching {"changes":[...]}.\n\nCHANGED SECTIONS:\n${JSON.stringify(changedSections)}`;
  const result = await model.generateContent(prompt);
  const text = result.response.text().replace(/^```json\s*/, '').replace(/\s*```$/, '');
  const parsed = responseSchema.parse(JSON.parse(text));
  return parsed.changes.map((change, index) => ({ ...change, id: changedSections[index]?.id || String(index) }));
}
