import { z } from 'zod';
import type { PolicyChange } from '@/lib/types';

const responseSchema = z.object({ changes: z.array(z.object({
  title: z.string(), changeType: z.enum(['added', 'removed', 'modified']), plainEnglish: z.string(), beforeMeaning: z.string(), afterMeaning: z.string(), whyItMatters: z.string(), affectedGroups: z.array(z.string()), impactScore: z.number().min(1).max(10), impactLevel: z.enum(['low', 'medium', 'high', 'critical']), confidence: z.number().min(0).max(1), category: z.string(), userAction: z.string().optional(), before: z.string(), after: z.string(),
})) });

export async function analyzePolicyChanges(changedSections: PolicyChange[]): Promise<PolicyChange[]> {
  const apiKey = process.env.ANYROUTER_API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('No AI API key is configured');
  const prompt = `You analyze policy differences for ordinary people. Use only the supplied previous wording, new wording, and deterministic diff. Never invent legal effects or give legal advice. Explain textual changes, practical effects, and uncertainty clearly. Keep grammar-only changes low impact. Return JSON only matching {"changes":[...]}.

CHANGED SECTIONS:
${JSON.stringify(changedSections)}`;
  const baseUrl = (process.env.ANYROUTER_BASE_URL || 'https://anyrouter.top/v1').replace(/\/$/, '');
  const result = await fetch(`${baseUrl}/chat/completions`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` }, body: JSON.stringify({ model: process.env.ANYROUTER_MODEL || 'gemini-2.5-flash', messages: [{ role: 'user', content: prompt }], temperature: 0.1, response_format: { type: 'json_object' } }), signal: AbortSignal.timeout(15000) });
  if (!result.ok) throw new Error(`AI provider returned ${result.status}`);
  const payload = await result.json() as { choices?: Array<{ message?: { content?: string } }> };
  const text = payload.choices?.[0]?.message?.content?.replace(/^```json\s*/, '').replace(/\s*```$/, '');
  if (!text) throw new Error('AI provider returned no content');
  const parsed = responseSchema.parse(JSON.parse(text));
  return parsed.changes.map((change, index) => ({ ...change, id: changedSections[index]?.id || String(index) }));
}
