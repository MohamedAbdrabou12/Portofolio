import type { Localized } from '@/app/providers/i18n'
import p001 from '@docs/prompts/original-P001-master-instructions.md?raw'
import p002 from '@docs/prompts/original-P002-additional-directives.md?raw'
import p003 from '@docs/prompts/original-P003-autonomous-execution-directives.md?raw'

/**
 * The owner's real prompts, bundled verbatim from docs/prompts/original-*.md (never edited).
 * Metadata mirrors docs/prompts/00-PROMPT-INDEX.md.
 */
export interface PromptRecord {
  id: string
  title: Localized
  date: string
  phases: string
  objective: Localized
  outcomes: Localized[]
  file: string
  text: string
}

export const prompts: PromptRecord[] = [
  {
    id: 'P001',
    title: { en: 'Master project instructions', ar: 'التعليمات الرئيسية للمشروع' },
    date: '2026-12-09',
    phases: '0 → 9',
    objective: {
      en: 'Define the whole product: vision, stack, design direction, assistant, backend, quality bar and a phased roadmap.',
      ar: 'تحديد المنتج كاملًا: الرؤية والتقنيات واتجاه التصميم والمساعد والخادم ومعايير الجودة وخارطة طريق مرحلية.',
    },
    outcomes: [
      {
        en: '22 functional requirements and the NFRs in PRODUCT_REQUIREMENTS.md',
        ar: '22 متطلبًا وظيفيًا والمتطلبات غير الوظيفية',
      },
      {
        en: 'ADR-001 to ADR-012 (architecture decisions)',
        ar: 'قرارات المعمارية ADR-001 إلى ADR-012',
      },
      {
        en: 'Phases 1–3 shipped: foundation, design system, portfolio, contact, SEO',
        ar: 'تسليم المراحل 1–3: الأساس ونظام التصميم والمحفظة والتواصل وSEO',
      },
    ],
    file: 'docs/prompts/original-P001-master-instructions.md',
    text: p001,
  },
  {
    id: 'P002',
    title: {
      en: 'Ownership, references and prompt engineering',
      ar: 'الملكية والمراجع وهندسة الأوامر',
    },
    date: '2026-12-09',
    phases: '0',
    objective: {
      en: 'Treat private reference files safely, document the owner’s role truthfully and keep an auditable prompt record.',
      ar: 'التعامل الآمن مع ملفات المراجع الخاصة، وتوثيق دور المالك بصدق، والاحتفاظ بسجل أوامر قابل للتدقيق.',
    },
    outcomes: [
      {
        en: 'REFERENCE_INVENTORY.md with source conflicts raised to the owner',
        ar: 'جرد المراجع مع رفع التعارضات إلى المالك',
      },
      {
        en: 'This prompt record and the README’s Human-AI section',
        ar: 'سجل الأوامر هذا وقسم التعاون بين الإنسان والذكاء الاصطناعي',
      },
      {
        en: 'Originals stay outside the repo; only optimized public derivatives ship',
        ar: 'تبقى الأصول خارج المستودع ولا يُنشر إلا المشتق المحسّن',
      },
    ],
    file: 'docs/prompts/original-P002-additional-directives.md',
    text: p002,
  },
  {
    id: 'P003',
    title: { en: 'Autonomous engineering execution', ar: 'التنفيذ الهندسي الذاتي' },
    date: '2026-12-09',
    phases: '1 → 9',
    objective: {
      en: 'More autonomy: self-merge through PRs, connect the real PostgreSQL 17, email notifications and an admin dashboard, LUMORA, and rename the assistant to MIRA.',
      ar: 'استقلالية أكبر: الدمج الذاتي عبر طلبات الدمج، وربط PostgreSQL 17 الحقيقي، وإشعارات البريد ولوحة التحكم، وLUMORA، وتسمية المساعد MIRA.',
    },
    outcomes: [
      {
        en: 'ADR-013 to ADR-017; PR + squash-merge workflow',
        ar: 'القرارات ADR-013 إلى ADR-017 وسير عمل الدمج المضغوط',
      },
      {
        en: 'Database settings and a safe provisioning command',
        ar: 'إعدادات قاعدة البيانات وأمر تهيئة آمن',
      },
      {
        en: 'NOVA renamed to MIRA across docs; this page',
        ar: 'تغيير اسم NOVA إلى MIRA وهذه الصفحة',
      },
    ],
    file: 'docs/prompts/original-P003-autonomous-execution-directives.md',
    text: p003,
  },
]

export interface PromptSection {
  id: string
  level: number
  title: string
  body: string
}

/** Splits a markdown prompt into heading sections (levels 1–2) for the reader's outline. */
export function splitSections(text: string): PromptSection[] {
  const out: PromptSection[] = []
  let current: PromptSection = { id: 's0', level: 1, title: '', body: '' }
  let inFence = false
  for (const line of text.split('\n')) {
    if (line.startsWith('```')) inFence = !inFence
    const m = !inFence ? /^(#{1,2})\s+(.*)$/.exec(line) : null
    if (m) {
      if (current.title || current.body.trim()) out.push(current)
      current = { id: `s${out.length + 1}`, level: m[1]!.length, title: m[2]!.trim(), body: '' }
    } else {
      current.body += line + '\n'
    }
  }
  if (current.title || current.body.trim()) out.push(current)
  return out
}

export const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length
