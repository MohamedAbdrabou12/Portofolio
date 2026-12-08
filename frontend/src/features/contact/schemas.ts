import { z } from 'zod'
import type { Dictionary } from '@/i18n'

/** Client-side schemas mirror backend/app/modules/contact/schemas.py (the server re-validates). */
export function buildSchemas(t: Dictionary['pages']['contact']['errors']) {
  const name = z.string().trim().min(2, { error: t.name }).max(120, { error: t.name })
  const email = z.email({ error: t.email })
  const message = z.string().trim().min(10, { error: t.message }).max(5000, { error: t.messageMax })

  return {
    contact: z.object({
      name,
      email,
      subject: z.string().trim().min(3, { error: t.subject }).max(160, { error: t.subject }),
      message,
    }),
    collaboration: z.object({
      name,
      email,
      company: z.string().trim().max(120).optional(),
      project_type: z.enum([
        'web_app',
        'backend_api',
        'frontend',
        'ai_integration',
        'consulting',
        'other',
      ]),
      budget: z.enum(['undisclosed', 'lt_1k', '1k_5k', '5k_15k', 'gt_15k']),
      timeline: z.enum(['flexible', 'lt_1m', '1_3m', 'gt_3m']),
      message,
    }),
    feedback: z.object({
      rating: z.number().int().min(1).max(5).optional(),
      email: z.union([z.literal(''), email]).optional(),
      message,
    }),
  }
}

export type Kind = 'contact' | 'collaboration' | 'feedback'
export type Schemas = ReturnType<typeof buildSchemas>
export type FormValues<K extends Kind> = z.input<Schemas[K]>
