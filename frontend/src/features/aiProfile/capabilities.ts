import type { Localized } from '@/app/providers/i18n'

/**
 * AI-assisted engineering capabilities, each classified by the evidence behind it (P003 §5).
 * Source of truth: docs/USER_PROFILE.md "AI capability, classified honestly".
 *
 * - client:    used to deliver client work (LUMORA, in progress)
 * - portfolio: demonstrated by this portfolio and its public history
 * - training:  formal training (ITI Generative AI module)
 * - learning:  concepts studied, not yet demonstrated in a project
 * - building:  being built on this site right now (not claimed until it ships)
 */
export type Tier = 'client' | 'portfolio' | 'training' | 'learning' | 'building'

export interface Evidence {
  label: Localized
  /** Internal route ("/ai-workflow") or a public URL. */
  href: string
}

export interface Capability {
  name: Localized
  tiers: Tier[]
  note: Localized
  evidence: Evidence[]
}

const REPO = 'https://github.com/MohamedAbdrabou12/Portofolio'
const LUMORA = 'https://github.com/MohamedAbdrabou12/LUMORA-ELITE-FITNESS'

const ev = {
  prompts: { label: { en: 'Prompt record', ar: 'سجل الأوامر' }, href: '/ai-workflow' },
  claudeMd: { label: { en: 'CLAUDE.md', ar: 'CLAUDE.md' }, href: `${REPO}/blob/main/CLAUDE.md` },
  progress: {
    label: { en: 'PROGRESS.md', ar: 'PROGRESS.md' },
    href: `${REPO}/blob/main/docs/PROGRESS.md`,
  },
  lumora: { label: { en: 'LUMORA repository', ar: 'مستودع LUMORA' }, href: LUMORA },
  prs: { label: { en: 'Pull requests', ar: 'طلبات الدمج' }, href: `${REPO}/pulls?q=is%3Apr` },
  engineering: { label: { en: 'Architecture explorer', ar: 'مستكشف المعمارية' }, href: '/engineering' },
  iti: { label: { en: 'ITI training', ar: 'تدريب ITI' }, href: '/about#education' },
  decisions: {
    label: { en: 'Decision records', ar: 'سجل القرارات' },
    href: `${REPO}/blob/main/docs/DECISIONS.md`,
  },
  tests: { label: { en: 'CI workflow', ar: 'مسار CI' }, href: `${REPO}/actions` },
} satisfies Record<string, Evidence>

export const capabilities: Capability[] = [
  {
    name: { en: 'Prompt engineering', ar: 'هندسة الأوامر' },
    tiers: ['client', 'portfolio'],
    note: {
      en: 'Structured, numbered specifications with constraints and acceptance criteria, stored verbatim and versioned.',
      ar: 'مواصفات منظّمة ومرقّمة بقيود ومعايير قبول، محفوظة حرفيًا ومؤرشفة بالإصدارات.',
    },
    evidence: [ev.prompts, ev.lumora],
  },
  {
    name: { en: 'Context engineering', ar: 'هندسة السياق' },
    tiers: ['client', 'portfolio'],
    note: {
      en: 'A permanent operating manual and a verified checkpoint file, so every AI session starts from facts, not memory.',
      ar: 'دليل تشغيل دائم وملف نقطة تحقق موثّقة، لتبدأ كل جلسة من الحقائق لا من الذاكرة.',
    },
    evidence: [ev.claudeMd, ev.progress],
  },
  {
    name: { en: 'AI coding assistants · Claude Code', ar: 'مساعدات البرمجة · Claude Code' },
    tiers: ['client', 'portfolio', 'training'],
    note: {
      en: 'Introduced in ITI training; now my daily implementation partner. LUMORA and this site were built with Claude Code under my direction.',
      ar: 'تعرّفت عليها في تدريب ITI، وأصبحت شريك التنفيذ اليومي. بُني LUMORA وهذا الموقع عبر Claude Code بتوجيهي.',
    },
    evidence: [ev.lumora, ev.prs],
  },
  {
    name: { en: 'Agentic development workflows', ar: 'سير عمل تطوير وكيلي' },
    tiers: ['client', 'portfolio'],
    note: {
      en: 'The assistant works branch by branch: implement, test, open a pull request, wait for CI, merge. Each step is gated and verified.',
      ar: 'يعمل المساعد فرعًا بفرع: تنفيذ ثم اختبار ثم طلب دمج ثم انتظار CI ثم دمج، وكل خطوة لها بوابة تحقق.',
    },
    evidence: [ev.decisions, ev.prs],
  },
  {
    name: { en: 'Code review and validation', ar: 'مراجعة الشيفرة والتحقق' },
    tiers: ['client', 'portfolio'],
    note: {
      en: 'Generated code is accepted only with passing lint, types and tests, plus visual checks; overclaims and wrong attributions are corrected.',
      ar: 'لا تُقبل الشيفرة المولّدة إلا بعد نجاح الفحص والأنواع والاختبارات والمراجعة البصرية، مع تصحيح المبالغات والنسب الخاطئ.',
    },
    evidence: [ev.tests, ev.prompts],
  },
  {
    name: { en: 'AI-assisted debugging', ar: 'تصحيح الأخطاء بمساعدة الذكاء الاصطناعي' },
    tiers: ['client', 'portfolio'],
    note: {
      en: 'Failures are reproduced first, fixed at the root cause, and covered by a test so they stay fixed.',
      ar: 'يُعاد إنتاج الخطأ أولًا ويُصلح من جذره ثم يُغطّى باختبار كي لا يعود.',
    },
    evidence: [ev.prompts],
  },
  {
    name: { en: 'AI-supported documentation and testing', ar: 'توثيق واختبار بدعم الذكاء الاصطناعي' },
    tiers: ['client', 'portfolio'],
    note: {
      en: 'Architecture decisions, API docs and test suites are written alongside the code and kept current with every change.',
      ar: 'تُكتب قرارات المعمارية ووثائق الواجهات والاختبارات مع الشيفرة وتُحدَّث مع كل تغيير.',
    },
    evidence: [ev.decisions, ev.engineering],
  },
  {
    name: { en: 'OpenAI API', ar: 'OpenAI API' },
    tiers: ['training'],
    note: {
      en: 'Chat and image generation in Python during the ITI Generative AI module.',
      ar: 'المحادثة وتوليد الصور بلغة Python ضمن وحدة الذكاء الاصطناعي التوليدي في ITI.',
    },
    evidence: [ev.iti],
  },
  {
    name: { en: 'Retrieval-augmented generation (RAG)', ar: 'التوليد المعزّز بالاسترجاع (RAG)' },
    tiers: ['training', 'portfolio'],
    note: {
      en: 'Built a RAG application with Django in ITI training. MIRA, this site’s assistant, retrieves verified portfolio facts with BM25 (English and Arabic) and cites its sources.',
      ar: 'بنيت تطبيق RAG باستخدام Django في تدريب ITI. ويسترجع MIRA، مساعد هذا الموقع، حقائق الملف الموثّقة بخوارزمية BM25 (بالعربية والإنجليزية) ويذكر مصادره.',
    },
    evidence: [ev.iti],
  },
  {
    name: { en: 'LLM integration', ar: 'دمج النماذج اللغوية' },
    tiers: ['training', 'building'],
    note: {
      en: 'MIRA’s Claude provider (official SDK, rate limits, a daily budget, offline fallback) is written and tested against a mocked client. It is not running live until an API key is configured, so it is not claimed as shipped yet.',
      ar: 'مزوّد Claude في MIRA (عبر الحزمة الرسمية، مع حدود للاستخدام وميزانية يومية ووضع احتياطي دون اتصال) مكتوب ومختبر مع عميل وهمي، ولا يعمل فعليًا قبل ضبط مفتاح API، لذا لا يُعرض كميزة مُطلقة بعد.',
    },
    evidence: [ev.iti],
  },
  {
    name: { en: 'Tool calling', ar: 'استدعاء الأدوات' },
    tiers: ['building'],
    note: {
      en: 'MIRA’s strict, allowlisted tools only propose actions, such as opening a project or pre-filling the contact form, and the visitor confirms. They are tested, but they go live with the LLM mode.',
      ar: 'أدوات MIRA الصارمة والمسموح بها تقترح الإجراءات فقط، مثل فتح مشروع أو تعبئة نموذج التواصل، والزائر هو من يؤكد. وهي مختبرة، وتعمل فعليًا مع وضع النموذج اللغوي.',
    },
    evidence: [],
  },
  {
    name: { en: 'MCP (Model Context Protocol)', ar: 'بروتوكول سياق النموذج (MCP)' },
    tiers: ['learning'],
    note: {
      en: 'Studying the concepts: tools, resources and prompts exposed to an assistant over a standard protocol. No MCP server has been built yet, so none is claimed.',
      ar: 'أدرس المفاهيم: أدوات وموارد وأوامر تُتاح للمساعد عبر بروتوكول قياسي. لم أبنِ خادم MCP بعد، فلا أدّعي ذلك.',
    },
    evidence: [],
  },
]

export const TIER_ORDER: Tier[] = ['client', 'portfolio', 'training', 'building', 'learning']
