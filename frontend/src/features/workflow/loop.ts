import type { Localized } from '@/app/providers/i18n'

/** The working loop (P003 §5), each step tied to a real artifact in this repository. */
export const loop: { title: Localized; body: Localized; artifact: string }[] = [
  {
    title: { en: 'Requirement analysis', ar: 'تحليل المتطلبات' },
    body: {
      en: 'Prompts become numbered functional and non-functional requirements.',
      ar: 'تتحول الأوامر إلى متطلبات وظيفية وغير وظيفية مرقّمة.',
    },
    artifact: 'docs/PRODUCT_REQUIREMENTS.md',
  },
  {
    title: { en: 'Task decomposition', ar: 'تقسيم المهام' },
    body: {
      en: 'Requirements are split into phases and features with explicit status.',
      ar: 'تُقسَّم المتطلبات إلى مراحل وميزات بحالة واضحة.',
    },
    artifact: 'docs/FEATURE_ROADMAP.md',
  },
  {
    title: { en: 'Context preparation', ar: 'إعداد السياق' },
    body: {
      en: 'A permanent operating manual and a checkpoint file, so each session starts from verified state.',
      ar: 'دليل تشغيل دائم وملف نقطة تحقق لتبدأ كل جلسة من حالة موثّقة.',
    },
    artifact: 'CLAUDE.md',
  },
  {
    title: { en: 'Structured prompts', ar: 'أوامر منظّمة' },
    body: {
      en: 'Each instruction is stored verbatim with an ID, phase, objective and status.',
      ar: 'يُحفظ كل أمر حرفيًا مع معرّف ومرحلة وهدف وحالة.',
    },
    artifact: 'docs/prompts/00-PROMPT-INDEX.md',
  },
  {
    title: { en: 'AI-assisted implementation', ar: 'تنفيذ بمساعدة الذكاء الاصطناعي' },
    body: {
      en: 'Claude Code implements one feature per branch, with decisions recorded as ADRs.',
      ar: 'ينفّذ Claude Code ميزة واحدة لكل فرع مع تسجيل القرارات.',
    },
    artifact: 'docs/DECISIONS.md',
  },
  {
    title: { en: 'Technical review', ar: 'المراجعة التقنية' },
    body: {
      en: 'Every change goes through a pull request with its test evidence before merge.',
      ar: 'يمر كل تغيير بطلب دمج مع أدلة الاختبار قبل الدمج.',
    },
    artifact: '.github/workflows/ci.yml',
  },
  {
    title: { en: 'Debugging', ar: 'تصحيح الأخطاء' },
    body: {
      en: 'Failures are reproduced, fixed at the root cause and written down.',
      ar: 'تُعاد الأعطال وتُصلح من جذورها وتُدوَّن.',
    },
    artifact: 'docs/DEVELOPMENT_LOG.md',
  },
  {
    title: { en: 'Testing', ar: 'الاختبار' },
    body: {
      en: 'Unit, API and component tests locally; the full Docker stack in CI.',
      ar: 'اختبارات الوحدات والواجهة البرمجية والمكوّنات محليًا، والمكدّس الكامل في CI.',
    },
    artifact: 'backend/tests/',
  },
  {
    title: { en: 'Iterative refinement', ar: 'التحسين التكراري' },
    body: {
      en: 'Visual QA in dark, light and Arabic RTL, on desktop and mobile, feeds the next iteration.',
      ar: 'فحص بصري بالوضعين الداكن والفاتح وبالعربية على الحاسوب والجوال يغذّي التكرار التالي.',
    },
    artifact: 'docs/PROGRESS.md',
  },
  {
    title: { en: 'Delivery & documentation', ar: 'التسليم والتوثيق' },
    body: {
      en: 'Squash-merged to main after green checks; the remote is verified, never assumed.',
      ar: 'دمج مضغوط بعد نجاح الفحوص، مع التحقق من المستودع البعيد لا افتراضه.',
    },
    artifact: 'README.md',
  },
]

/** Real corrections recorded in docs/DEVELOPMENT_LOG.md. */
export const corrections: { title: Localized; body: Localized }[] = [
  {
    title: { en: 'Overclaiming copy removed', ar: 'حذف عبارات مبالغ فيها' },
    body: {
      en: 'The contact page said messages “go straight to me” before any notification existed, and the privacy policy promised a retention period nothing enforced. Both were rewritten to say only what the system does.',
      ar: 'قالت صفحة التواصل إن الرسائل «تصلني مباشرة» قبل وجود أي إشعار، ووعدت سياسة الخصوصية بمدة احتفاظ لا يطبّقها شيء. أُعيدت صياغتهما لتقولا ما يفعله النظام فقط.',
    },
  },
  {
    title: { en: 'A test caught a silent security bug', ar: 'اختبار كشف خللًا أمنيًا صامتًا' },
    body: {
      en: 'The JSON-LD serializer replaced “<” with itself (a JavaScript escape written one level too shallow). A new escaping test failed, and the fix now emits a literal \\u003c.',
      ar: 'كان مُسلسِل JSON-LD يستبدل «<» بنفسه بسبب خطأ في الهروب. فشل اختبار جديد، وأصبح الإصلاح يُخرج ‎\\u003c‎ حرفيًا.',
    },
  },
  {
    title: { en: 'Attribution kept honest', ar: 'الحفاظ على دقة النَّسب' },
    body: {
      en: 'Book Nook is a team project hosted on a teammate’s account, and its AI recommendation feature is credited to the team, not to me, exactly as the owner constraint requires.',
      ar: 'Book Nook مشروع فريق مستضاف على حساب أحد الزملاء، وتُنسب ميزة التوصيات بالذكاء الاصطناعي فيه إلى الفريق لا إليّ، كما يقتضي قيد المالك.',
    },
  },
  {
    title: { en: 'No guessed dates', ar: 'لا تواريخ مُخمّنة' },
    body: {
      en: 'Where the CV and certificates disagreed, the certificate dates were used and the conflict was raised to me. Training projects without verified dates show no dates at all.',
      ar: 'عند تعارض السيرة الذاتية مع الشهادات اعتُمدت تواريخ الشهادات ورُفع التعارض إليّ، ومشاريع التدريب غير الموثقة التاريخ تظهر دون تواريخ.',
    },
  },
  {
    title: { en: 'Screenshots over assumptions', ar: 'لقطات الشاشة بدل الافتراضات' },
    body: {
      en: 'Automated screenshots at 390 px found the header overflowing on phones and Arabic headings colliding; both were fixed before merge.',
      ar: 'كشفت لقطات آلية بعرض 390 بكسل تجاوز الترويسة على الهواتف وتداخل العناوين العربية، وأُصلحا قبل الدمج.',
    },
  },
]
