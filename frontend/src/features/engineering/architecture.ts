import type { Localized } from '@/app/providers/i18n'

/**
 * A model of THIS platform as it exists in the repository. Every node lists real files, and
 * `status` is honest: 'planned' parts are shown as planned, never as running.
 */
export type NodeStatus = 'live' | 'planned'

export interface ArchNode {
  id: string
  layer: LayerId
  name: string
  status: NodeStatus
  summary: Localized
  responsibilities: Localized[]
  tech: string[]
  files: string[]
}

export type LayerId = 'client' | 'edge' | 'api' | 'data' | 'delivery'

export const layers: { id: LayerId; name: Localized }[] = [
  { id: 'client', name: { en: 'Client', ar: 'العميل' } },
  { id: 'edge', name: { en: 'Edge', ar: 'الحافة' } },
  { id: 'api', name: { en: 'Application (FastAPI)', ar: 'التطبيق (FastAPI)' } },
  { id: 'data', name: { en: 'Data', ar: 'البيانات' } },
  { id: 'delivery', name: { en: 'Delivery', ar: 'التسليم' } },
]

export const nodes: ArchNode[] = [
  {
    id: 'spa',
    layer: 'client',
    name: 'React SPA',
    status: 'live',
    summary: {
      en: 'React 19 + TypeScript single-page app with lazy routes, typed EN/AR dictionaries, dark/light themes and a bundled-content fallback.',
      ar: 'تطبيق صفحة واحدة بـ React 19 وTypeScript، بمسارات محمّلة عند الطلب وقواميس عربية/إنجليزية مُنمّطة وسمات داكنة/فاتحة ومحتوى احتياطي مضمّن.',
    },
    responsibilities: [
      {
        en: 'Routing, rendering and metadata (React Router 7, React 19 head hoisting)',
        ar: 'التوجيه والعرض والبيانات الوصفية',
      },
      {
        en: 'Server state with TanStack Query; falls back to bundled content if the API is down',
        ar: 'حالة الخادم عبر TanStack Query مع الرجوع إلى المحتوى المضمّن عند تعطل الواجهة البرمجية',
      },
      {
        en: 'Forms validated with React Hook Form + Zod, mirroring backend rules',
        ar: 'نماذج تتحقق منها React Hook Form وZod بما يطابق قواعد الخادم',
      },
    ],
    tech: [
      'React 19',
      'TypeScript',
      'Vite',
      'Tailwind v4',
      'TanStack Query',
      'React Router 7',
      'Zod',
    ],
    files: [
      'frontend/src/app/router.tsx',
      'frontend/src/features/content/hooks.ts',
      'frontend/src/lib/api.ts',
    ],
  },
  {
    id: 'caddy',
    layer: 'edge',
    name: 'Caddy',
    status: 'live',
    summary: {
      en: 'Reverse proxy and TLS terminator: automatic HTTPS, security headers and a strict Content-Security-Policy; routes /api/* to the backend.',
      ar: 'وكيل عكسي ومُنهٍ لـ TLS: HTTPS تلقائي وترويسات أمان وسياسة CSP صارمة، ويوجّه ‎/api/*‎ إلى الخادم.',
    },
    responsibilities: [
      {
        en: 'HTTPS, HSTS, CSP, frame and MIME protections',
        ar: 'HTTPS وHSTS وCSP وحماية الإطارات وأنواع MIME',
      },
      {
        en: 'Path routing: /api/* → FastAPI, everything else → static frontend',
        ar: 'توجيه المسارات: ‎/api/*‎ إلى FastAPI والباقي إلى الواجهة الثابتة',
      },
    ],
    tech: ['Caddy 2', 'HTTP/2', 'zstd/gzip'],
    files: ['infra/caddy/Caddyfile', 'docker-compose.yml'],
  },
  {
    id: 'nginx',
    layer: 'edge',
    name: 'nginx (static)',
    status: 'live',
    summary: {
      en: 'Serves the production build: fingerprinted assets cached for a year, images for a week, HTML always revalidated.',
      ar: 'يقدّم نسخة الإنتاج: أصول ببصمة تُخزَّن عامًا، والصور أسبوعًا، وHTML يُعاد التحقق منه دائمًا.',
    },
    responsibilities: [
      {
        en: 'SPA fallback to index.html for client-side routes',
        ar: 'الرجوع إلى index.html لمسارات الواجهة',
      },
      { en: 'Cache policy per asset class', ar: 'سياسة تخزين مؤقت لكل نوع من الأصول' },
    ],
    tech: ['nginx 1.29', 'multi-stage Docker build'],
    files: ['infra/nginx/frontend.conf', 'frontend/Dockerfile'],
  },
  {
    id: 'core',
    layer: 'api',
    name: 'API core',
    status: 'live',
    summary: {
      en: 'FastAPI application factory: settings bound to app state, ASGI middleware (request IDs, security headers, body-size limit, CORS) and one error envelope for every failure.',
      ar: 'مصنع تطبيق FastAPI: إعدادات مربوطة بحالة التطبيق، وطبقات وسيطة (معرّف الطلب وترويسات الأمان وحد حجم الطلب وCORS)، وغلاف أخطاء موحّد.',
    },
    responsibilities: [
      { en: 'Consistent {error: {code, message, details}} responses', ar: 'استجابات أخطاء موحّدة' },
      {
        en: 'Production refuses insecure secrets and SQLite',
        ar: 'بيئة الإنتاج ترفض الأسرار غير الآمنة وSQLite',
      },
      {
        en: 'Health endpoint with a real database check',
        ar: 'نقطة فحص صحة تتحقق فعليًا من قاعدة البيانات',
      },
    ],
    tech: ['FastAPI', 'Pydantic v2', 'uvicorn', 'structured logging'],
    files: [
      'backend/app/main.py',
      'backend/app/core/middleware.py',
      'backend/app/core/errors.py',
      'backend/app/core/config.py',
    ],
  },
  {
    id: 'content-api',
    layer: 'api',
    name: 'Portfolio & projects',
    status: 'live',
    summary: {
      en: 'Read APIs for profile, experience, education, skills and projects, with bilingual full-text search, facets and pagination.',
      ar: 'واجهات قراءة للملف الشخصي والخبرات والتعليم والمهارات والمشاريع، مع بحث نصي ثنائي اللغة وتصنيفات وترقيم صفحات.',
    },
    responsibilities: [
      { en: 'Router → service → repository layering', ar: 'طبقات: موجّه ← خدمة ← مستودع' },
      {
        en: 'Escaped LIKE search over denormalized keys (portable SQLite/PostgreSQL)',
        ar: 'بحث LIKE آمن على مفاتيح مُسطّحة (يعمل على SQLite وPostgreSQL)',
      },
    ],
    tech: ['SQLAlchemy 2 (async)', 'Pydantic'],
    files: [
      'backend/app/modules/projects/repository.py',
      'backend/app/modules/projects/router.py',
      'backend/app/modules/portfolio/router.py',
    ],
  },
  {
    id: 'contact',
    layer: 'api',
    name: 'Submissions',
    status: 'live',
    summary: {
      en: 'One discriminated endpoint for messages, project inquiries and feedback: strict validation, honeypot and fill-time spam checks, per-client and global rate limits.',
      ar: 'نقطة واحدة للرسائل واستفسارات المشاريع والملاحظات: تحقق صارم، وفخ للروبوتات وفحص زمن التعبئة، وحدود معدّل لكل عميل وعامة.',
    },
    responsibilities: [
      {
        en: 'Spam is accepted silently but never stored',
        ar: 'الرسائل المزعجة تُقبل بصمت ولا تُخزَّن',
      },
      {
        en: 'Clients keyed by a salted HMAC of the IP; raw IPs are never stored',
        ar: 'تمييز العملاء ببصمة HMAC مملّحة لعنوان IP دون تخزينه',
      },
    ],
    tech: ['Pydantic discriminated unions', 'fixed-window rate limiting'],
    files: [
      'backend/app/modules/contact/schemas.py',
      'backend/app/modules/contact/service.py',
      'backend/app/core/ratelimit.py',
    ],
  },
  {
    id: 'admin',
    layer: 'api',
    name: 'Admin & notifications',
    status: 'live',
    summary: {
      en: 'A protected /admin dashboard API and a transactional email outbox: every submission is stored first, then a notification is delivered with retries (ADR-015, ADR-016).',
      ar: 'واجهة لوحة تحكم محمية في /admin وصندوق صادر للبريد: تُحفظ كل رسالة أولًا ثم يُرسل الإشعار مع إعادة المحاولة.',
    },
    responsibilities: [
      {
        en: 'bcrypt password hashes, HttpOnly SameSite=Strict session cookie, CSRF token, login rate limit',
        ar: 'تجزئة bcrypt وجلسة بملف تعريف HttpOnly وSameSite=Strict ورمز CSRF وحد لمحاولات الدخول',
      },
      {
        en: 'Outbox row written in the same transaction; backoff retries, failure logging, manual retry',
        ar: 'سجل الإشعار يُكتب في نفس المعاملة؛ إعادة محاولة متدرجة وتسجيل الأخطاء وإعادة يدوية',
      },
      {
        en: 'Search, filter, status, internal notes and archive for every message',
        ar: 'بحث وتصفية وحالة وملاحظات داخلية وأرشفة لكل رسالة',
      },
    ],
    tech: ['bcrypt', 'PyJWT', 'SMTP / Resend', 'TanStack Query'],
    files: [
      'backend/app/modules/admin/',
      'backend/app/modules/notifications/service.py',
      'frontend/src/features/admin/',
    ],
  },
  {
    id: 'mira',
    layer: 'api',
    name: 'MIRA assistant',
    status: 'live',
    summary: {
      en: 'Retrieval-grounded assistant over verified public knowledge, with a provider abstraction and tools that only propose actions.',
      ar: 'مساعد يستند إلى معرفة عامة موثّقة، مع طبقة تجريد لمزوّدي النماذج وأدوات تقترح الإجراءات فقط.',
    },
    responsibilities: [
      {
        en: 'Visitor input is untrusted; no file, env or shell access',
        ar: 'مدخلات الزوار غير موثوقة، ولا وصول للملفات أو البيئة أو الطرفية',
      },
      {
        en: 'Answers in offline knowledge mode (no model call) unless an Anthropic key is configured',
        ar: 'يجيب بوضع المعرفة دون اتصال (دون استدعاء نموذج) ما لم يُضبط مفتاح Anthropic',
      },
      {
        en: 'Refuses private questions before any model call; never stores conversations',
        ar: 'يرفض الأسئلة الخاصة قبل أي استدعاء للنموذج، ولا يحفظ المحادثات',
      },
    ],
    tech: ['BM25 retrieval (EN/AR)', 'Anthropic SDK (optional)', 'Strict tool schemas'],
    files: ['backend/app/modules/ai_assistant/', 'backend/knowledge/', 'frontend/src/features/mira/'],
  },
  {
    id: 'postgres',
    layer: 'data',
    name: 'PostgreSQL 17',
    status: 'live',
    summary: {
      en: 'System of record for content and submissions; schema managed by Alembic migrations (checked for drift in CI).',
      ar: 'المصدر الرسمي للمحتوى والرسائل، ويُدار مخططه بترحيلات Alembic تُفحص في CI.',
    },
    responsibilities: [
      { en: 'JSONB for flexible content documents', ar: 'JSONB لمستندات المحتوى المرنة' },
      {
        en: 'Migrations run automatically when the backend container starts',
        ar: 'تعمل الترحيلات تلقائيًا عند تشغيل حاوية الخادم',
      },
    ],
    tech: ['PostgreSQL 17', 'Alembic', 'asyncpg'],
    files: [
      'backend/app/db/models.py',
      'backend/alembic/versions/',
      'backend/docker-entrypoint.sh',
    ],
  },
  {
    id: 'redis',
    layer: 'data',
    name: 'Redis',
    status: 'live',
    summary: {
      en: 'Shared, expiring rate-limit counters so limits hold across workers; an in-memory store is used when Redis is not configured.',
      ar: 'عدّادات حدود معدّل مشتركة ومنتهية الصلاحية، مع مخزن في الذاكرة عند غياب Redis.',
    },
    responsibilities: [
      { en: 'Atomic INCR + EXPIRE per window', ar: 'زيادة وانتهاء صلاحية ذريّان لكل نافذة' },
    ],
    tech: ['Redis 7.4'],
    files: ['backend/app/core/ratelimit.py'],
  },
  {
    id: 'content',
    layer: 'data',
    name: 'content/*.json',
    status: 'live',
    summary: {
      en: 'Content as code: verified bilingual JSON validated by strict schemas, seeded into the database and bundled into the frontend as a fallback.',
      ar: 'المحتوى كشيفرة: ملفات JSON ثنائية اللغة موثّقة تتحقق منها مخططات صارمة، تُزرع في قاعدة البيانات وتُضمَّن في الواجهة كاحتياط.',
    },
    responsibilities: [
      { en: 'Unknown fields rejected (extra = forbid)', ar: 'رفض الحقول غير المعروفة' },
      { en: 'Private data never enters this layer', ar: 'لا تدخل البيانات الخاصة هذه الطبقة أبدًا' },
    ],
    tech: ['JSON', 'Pydantic (extra=forbid)'],
    files: ['content/projects.json', 'backend/app/db/seed.py'],
  },
  {
    id: 'ci',
    layer: 'delivery',
    name: 'GitHub Actions',
    status: 'live',
    summary: {
      en: 'Every push and pull request runs lint, strict type checks, tests, a PostgreSQL migration round-trip and a full Docker stack smoke test over HTTPS.',
      ar: 'كل دفع وطلب دمج يشغّل الفحص والأنواع الصارمة والاختبارات وترحيلات PostgreSQL ذهابًا وإيابًا واختبار المكدّس الكامل عبر HTTPS.',
    },
    responsibilities: [
      {
        en: 'Backend: ruff, mypy --strict, pytest, alembic upgrade/downgrade/check',
        ar: 'الخادم: ruff وmypy وpytest وفحص الترحيلات',
      },
      {
        en: 'Frontend: eslint, tsc, vitest, production build',
        ar: 'الواجهة: eslint وtsc وvitest وبناء الإنتاج',
      },
      {
        en: 'Stack: docker compose up --wait, then curl through Caddy',
        ar: 'المكدّس: تشغيل docker compose ثم الفحص عبر Caddy',
      },
    ],
    tech: ['GitHub Actions', 'Docker Compose'],
    files: ['.github/workflows/ci.yml'],
  },
]

export interface Flow {
  id: string
  name: Localized
  steps: { node: string; text: Localized }[]
}

export const flows: Flow[] = [
  {
    id: 'project',
    name: { en: 'Open a project case study', ar: 'فتح دراسة حالة مشروع' },
    steps: [
      {
        node: 'spa',
        text: {
          en: 'The router lazy-loads the page; bundled content renders immediately.',
          ar: 'يحمّل الموجّه الصفحة عند الطلب ويُعرض المحتوى المضمّن فورًا.',
        },
      },
      {
        node: 'caddy',
        text: {
          en: 'GET /api/v1/projects/{slug} arrives over HTTPS with security headers.',
          ar: 'يصل الطلب عبر HTTPS مع ترويسات الأمان.',
        },
      },
      {
        node: 'core',
        text: {
          en: 'Middleware assigns a request ID and enforces limits.',
          ar: 'تعيّن الطبقة الوسيطة معرّفًا للطلب وتطبّق الحدود.',
        },
      },
      {
        node: 'content-api',
        text: {
          en: 'The service validates the slug and asks the repository.',
          ar: 'تتحقق الخدمة من المعرّف وتستعلم المستودع.',
        },
      },
      {
        node: 'postgres',
        text: {
          en: 'One indexed lookup returns the project document.',
          ar: 'استعلام مفهرس واحد يعيد مستند المشروع.',
        },
      },
      {
        node: 'spa',
        text: {
          en: 'TanStack Query swaps in live data; if the API fails, the fallback stays with a notice.',
          ar: 'تُستبدل البيانات الحية، وعند الفشل يبقى الاحتياط مع تنبيه.',
        },
      },
    ],
  },
  {
    id: 'contact',
    name: { en: 'Send a contact message', ar: 'إرسال رسالة تواصل' },
    steps: [
      {
        node: 'spa',
        text: {
          en: 'Zod validates the form; a honeypot and fill time travel with it.',
          ar: 'تتحقق Zod من النموذج، ويُرسل معه فخ الروبوتات وزمن التعبئة.',
        },
      },
      {
        node: 'caddy',
        text: { en: 'POST /api/v1/submissions over HTTPS.', ar: 'طلب POST عبر HTTPS.' },
      },
      {
        node: 'core',
        text: {
          en: 'Body-size limit and request ID applied before any parsing.',
          ar: 'يُطبّق حد حجم الطلب قبل أي تحليل.',
        },
      },
      {
        node: 'contact',
        text: {
          en: 'Strict schema per kind; spam heuristics.',
          ar: 'مخطط صارم لكل نوع وفحوص للرسائل المزعجة.',
        },
      },
      {
        node: 'redis',
        text: {
          en: 'Per-client and global counters checked atomically.',
          ar: 'فحص العدّادات لكل عميل وعامّة بشكل ذرّي.',
        },
      },
      {
        node: 'postgres',
        text: {
          en: 'The submission is stored; a 201 receipt returns its id.',
          ar: 'تُخزَّن الرسالة ويعود إيصال 201 بمعرّفها.',
        },
      },
      {
        node: 'admin',
        text: {
          en: 'In the same transaction an outbox row is queued; the dispatcher emails the owner, retrying on failure, and the message appears in /admin.',
          ar: 'في المعاملة نفسها يُضاف سجل إشعار؛ يرسل المُرسِل بريدًا للمالك مع إعادة المحاولة عند الفشل، وتظهر الرسالة في لوحة التحكم.',
        },
      },
    ],
  },
  {
    id: 'ship',
    name: { en: 'Ship a feature', ar: 'تسليم ميزة' },
    steps: [
      {
        node: 'content',
        text: {
          en: 'Change content or code on a feature branch.',
          ar: 'تعديل المحتوى أو الشيفرة على فرع ميزة.',
        },
      },
      {
        node: 'ci',
        text: {
          en: 'CI runs lint, types, tests, migrations and the Docker stack.',
          ar: 'يشغّل CI الفحوص والأنواع والاختبارات والترحيلات والمكدّس.',
        },
      },
      {
        node: 'postgres',
        text: {
          en: 'Alembic upgrade → downgrade → upgrade, then a drift check.',
          ar: 'ترحيل للأمام وللخلف ثم فحص الانحراف.',
        },
      },
      {
        node: 'caddy',
        text: {
          en: 'Smoke tests hit the real stack through HTTPS.',
          ar: 'اختبارات دخان على المكدّس الحقيقي عبر HTTPS.',
        },
      },
      {
        node: 'spa',
        text: {
          en: 'Green checks → squash-merge to main.',
          ar: 'نجاح الفحوص ← دمج مضغوط في main.',
        },
      },
    ],
  },
]

/** GitHub URL for a repository path; directories end with '/'. */
export const repoUrl = (path: string) =>
  `https://github.com/MohamedAbdrabou12/Portofolio/${path.endsWith('/') ? 'tree' : 'blob'}/main/${path.replace(/\/$/, '')}`
