<div align="center">

# Mohamed Abdrabou.ai

### Building intelligent systems. Engineering real solutions.

The personal engineering ecosystem of **Mohamed Abdrabou**, Full Stack Developer · AI-Assisted Software Engineer · IT Specialist (Dubai, UAE).

`React 19` · `TypeScript` · `FastAPI` · `PostgreSQL` · `Redis` · `Docker` · `RAG` · `LLM tool calling`

</div>

> **Status:** active development. This README separates what is **✅ implemented** from what is
> **⬜ planned**. Live progress: [`docs/PROGRESS.md`](docs/PROGRESS.md).

---

## 1. Project introduction
Mohamed Abdrabou.ai (formerly MOHAMED.AI) is more than a portfolio. It is a full-stack product: a bilingual (English / Arabic, RTL)
web experience, a FastAPI backend with real data and forms, **MIRA** (a retrieval-grounded AI
assistant), and a documented, auditable record of how the project was directed and built with AI tools.

## 2. Vision and objectives
1. Show that Mohamed **builds real software**: architecture, APIs, data, UI, tests, deployment.
2. Show that Mohamed **directs and critically evaluates AI tools** in an engineering workflow.
3. Show that Mohamed **takes ownership** of a complex idea and drives it to a delivered product.

## 3. About Mohamed Abdrabou
Full Stack Developer working with Python (FastAPI, Django), React, TypeScript and PostgreSQL. As a
freelance developer on **Itkan Academy** (a multi-branch Quran school management platform, five-developer
team), he set up the backend architecture and delivered RBAC, JWT authentication, branch-level data
isolation middleware, async database migrations, and Celery/Redis email notifications. He previously
worked as an IT Support Specialist at Orange International Company. He holds a BBA from Helwan
University and completed the ITI *Full Stack Web Development Using Python* track, including its
Generative AI module (OpenAI API, RAG).

## 4. My role in this project: Product Owner and AI Workflow Director
I initiated this project and I direct it. I defined its vision and objectives, wrote the structured
specifications ([P001](docs/prompts/original-P001-master-instructions.md),
[P002](docs/prompts/original-P002-additional-directives.md)), supplied and verified the reference
material, and set the rules for accuracy, privacy and quality. I take part in architecture and
implementation decisions, review the AI-generated plans, code and content, request corrections,
follow progress feature by feature, and accept or reject the results.

**Claude Code and other AI tools are implementation collaborators working under that direction.** I do
not claim to have typed every line by hand. I claim responsibility for what this project is: its
requirements, its decisions, its review and its final quality.

| Responsibility | Evidence in this repo |
|---|---|
| Vision and requirements | [`docs/prompts/`](docs/prompts/), [`PRODUCT_REQUIREMENTS.md`](docs/PRODUCT_REQUIREMENTS.md) |
| Context engineering | [`CLAUDE.md`](CLAUDE.md), [`USER_PROFILE.md`](docs/USER_PROFILE.md), [`REFERENCE_INVENTORY.md`](docs/REFERENCE_INVENTORY.md) |
| Decision participation | [`DECISIONS.md`](docs/DECISIONS.md) (each ADR is marked as owner instruction or AI recommendation) |
| Review and acceptance | Feature branches, commit history, [`PROGRESS.md`](docs/PROGRESS.md) |

## 5. Human-AI collaboration methodology

```mermaid
flowchart LR
  A[Vision] --> B[Requirements]
  B --> C[Context engineering]
  C --> D[Prompt design]
  D --> E[AI-assisted implementation]
  E --> F[Human review]
  F --> G[Testing]
  G --> H{Accepted?}
  H -- no --> I[Refinement] --> E
  H -- yes --> J[Git commit + push]
  J --> K[Deployment]
```

## 6. Prompt engineering and context management
- **Specifications as prompts:** long-form, sectioned, with explicit constraints, for example *"do not
  invent metrics"*, *"distinguish training from production experience"*, *"never force-push"*.
- **Persistent context:** `CLAUDE.md` and `docs/` mean the project does not depend on any single chat
  session. Every session starts by reading them.
- **Ground truth files:** facts about me come only from `docs/USER_PROFILE.md`, which is
  cross-checked against my CV and certificates. Conflicts are logged, not silently resolved.
- **Auditable record:** [`docs/prompts/00-PROMPT-INDEX.md`](docs/prompts/00-PROMPT-INDEX.md).

## 7. AI-assisted development workflow
Each feature follows: plan → implement on a feature branch → run tests, lint and type checks → review
→ update docs → commit → push → verify the push → record it in `PROGRESS.md`.

## 8. Architecture overview
```mermaid
flowchart LR
  V[Browser] -->|HTTPS| P[Caddy]
  P --> F[React SPA]
  P -->|/api| B[FastAPI modular monolith]
  B --> DB[(PostgreSQL)]
  B --> R[(Redis)]
  B -.optional.-> L[LLM provider]
```
Details: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## 9. Technology stack
See [`docs/TECH_STACK.md`](docs/TECH_STACK.md). Every choice is listed with its reason and the
alternatives considered.

## 10. MIRA AI assistant ✅ (offline mode live; LLM mode needs an API key)
A floating assistant that answers from a curated public knowledge base (BM25 retrieval over the
site's own content, English and Arabic, cited sources). It refuses private questions before any
model call, stores no conversations, and proposes allowlisted actions the visitor confirms, such as
opening a contact form with an editable draft. It runs in offline knowledge mode by default; Claude
(via the official Anthropic SDK) is optional and has not yet been verified live. See [`docs/AI_ASSISTANT.md`](docs/AI_ASSISTANT.md).

## 11. Core features
| Feature | Status |
|---|---|
| Documentation, ADRs, prompt record | ✅ |
| Foundation (backend, frontend, Docker, CI) | ✅ |
| Design system, dark/light, EN/AR RTL | ✅ |
| Portfolio pages + project case studies | ✅ |
| Contact / collaboration / feedback forms + API (rate-limited) | ✅ |
| SEO (meta, sitemap, robots, OG image, JSON-LD) | ✅ |
| Engineering page: interactive architecture explorer | ✅ |
| AI Workflow page: roles, loop, verbatim prompt explorer | ✅ |
| Email notifications (outbox, retries) + protected admin dashboard | ✅ (email delivery awaits credentials) |
| AI Lab, Playground | ⬜ |
| MIRA | ⬜ |
| GitHub sync, analytics | ⬜ |

## 12. Project structure
See [`CLAUDE.md §3`](CLAUDE.md).

## 13. Backend architecture
FastAPI, router → service → repository per module, async SQLAlchemy 2, Alembic, Pydantic v2,
centralized error envelope, `/api/v1` versioning. *(Expanded as modules land.)*

## 14. Frontend architecture
Vite + React 19 + strict TypeScript, feature folders, TanStack Query, React Hook Form + Zod,
Tailwind v4 tokens, typed EN/AR dictionaries.

## 15. Database design
See [`docs/ARCHITECTURE.md §7`](docs/ARCHITECTURE.md).

## 16. API documentation
OpenAPI at `/api/docs`. Summary: [`docs/API_DOCUMENTATION.md`](docs/API_DOCUMENTATION.md).

## 17. Docker setup
```bash
cp .env.example .env          # fill POSTGRES_PASSWORD, JWT_SECRET, IP_HASH_SALT
docker compose up -d --build  # proxy (Caddy) · frontend (nginx) · backend (FastAPI) · postgres · redis
curl -k https://localhost/api/health
```
Migrations run automatically when the backend container starts (`alembic upgrade head`).
CI builds and starts the full stack on every push and smoke-tests it through the proxy.

## 18. Local development
```bash
# Backend (Python 3.12): SQLite by default, no services needed
cd backend
python -m venv .venv && .venv/Scripts/activate      # Windows (use bin/activate on macOS/Linux)
pip install -r requirements-dev.txt
uvicorn app.main:app --reload                        # http://localhost:8000/api/docs

# Frontend (Node 22)
cd frontend
npm install
npm run dev                                          # http://localhost:5173 (proxies /api → :8000)

# Optional: PostgreSQL + Redis for local work
docker compose -f docker-compose.dev.yml up -d
```

## 19. Testing and quality assurance
| Layer | Command | Tools |
|---|---|---|
| Backend | `pytest` · `ruff check .` · `mypy` | pytest, httpx ASGI client, SQLite |
| Migrations | `alembic upgrade head && alembic downgrade base` (CI, PostgreSQL 17) | Alembic |
| Frontend | `npm run lint` · `npm run typecheck` · `npm test` · `npm run build` | ESLint, tsc, Vitest, Testing Library |
| Stack | `docker compose up --wait` + HTTPS smoke test (CI) | Docker, Caddy |
| E2E | `npm run e2e` | Playwright *(Phase 7)* |
## 20. Security and privacy
See [`docs/SECURITY.md`](docs/SECURITY.md).
## 21. Deployment ⬜
See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).
## 22. Prompt engineering documentation
[`docs/prompts/`](docs/prompts/): originals verbatim, an index with IDs and statuses, and per-phase records.
## 23. Development roadmap
[`docs/FEATURE_ROADMAP.md`](docs/FEATURE_ROADMAP.md)
## 24. Engineering decisions
[`docs/DECISIONS.md`](docs/DECISIONS.md)
## 25. Future improvements
Vector retrieval (pgvector), an MCP server over the portfolio service layer, build-time prerendering.

## 26. Contact and professional links
- Email: [mohamedabdrabou840@gmail.com](mailto:mohamedabdrabou840@gmail.com)
- WhatsApp / phone (UAE): [+971 55 161 2360](https://wa.me/971551612360)
- LinkedIn: [linkedin.com/in/mohamed-abdrabou12](https://www.linkedin.com/in/mohamed-abdrabou12/)
- GitHub: [github.com/MohamedAbdrabou12](https://github.com/MohamedAbdrabou12)
