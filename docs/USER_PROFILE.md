# User Profile — verified facts

> Source of truth for all public content about Mohamed. Every line is traceable to a reference
> file (see `REFERENCE_INVENTORY.md`). If something is not here, it must not be published.
>
> Legend: **[CV]** Master CV PDF · **[INFO]** info.txt · **[ITI]** ITI certificate ·
> **[ROUTE]** Route certificate · **[GH]** public GitHub data · **[OWNER]** stated in the owner's
> project instructions (P001/P002).

## Identity

| Field | Value | Source | Public? |
|---|---|---|---|
| Full name | Mohamed Abdrabou Abo Bakr Abdrabou | CV, OWNER | Yes |
| Professional name | Mohamed Abdrabou | OWNER | Yes |
| Title | Full Stack Developer | CV | Yes |
| Positioning | Full Stack Developer · AI-Assisted Software Engineer · IT Specialist | OWNER | Yes |
| Tagline | "Building intelligent systems. Engineering real solutions." | OWNER | Yes |
| Location | Dubai, United Arab Emirates. Open to opportunities across the UAE | CV, INFO | Yes |
| Email | mohamedabdrabou840@gmail.com | CV, INFO | Yes |
| UAE phone / WhatsApp | +971 55 161 2360 | CV, INFO | Yes |
| Egyptian phone | (withheld) | INFO | **No, never publish** |
| LinkedIn | https://www.linkedin.com/in/mohamed-abdrabou12/ | CV, INFO | Yes |
| GitHub | https://github.com/MohamedAbdrabou12 | CV, INFO | Yes |
| Languages | Arabic (Native), English (Professional) | CV | Yes |
| Photo | Professional headshot | Photo file | Yes (approved by OWNER) |
| Nationality, age, marital/visa status | — | — | **Never publish** |

## Professional summary (CV, paraphrase allowed, facts fixed)

Full Stack Developer building web platforms with Python (FastAPI, Django), React, TypeScript and
PostgreSQL. As a freelance developer on Itkan Academy, a multi-branch Quran school management platform
built by a **five-developer team**, he set up the backend architecture and delivered RBAC, JWT auth,
branch-level data isolation middleware, async database migrations, and Celery + Redis email
notifications. He also built features for team-built e-commerce and e-learning platforms and completed
Generative AI training (OpenAI API, RAG) at ITI. He brings IT support experience at Orange International
Company and a BBA. He is an advanced Microsoft Office and Excel user.

## Experience

### Full Stack Developer, Freelance · Oct 2025 – Present · Remote [CV]
Client project: **Itkan Academy**, a multi-branch Quran school management platform. Five-developer Agile team.
- Set up the modular FastAPI backend and migrated it to async SQLAlchemy (asyncpg) on PostgreSQL.
- Designed data models and Alembic migrations (including async migration support) for users,
  branches, students, parents, teachers and classes, with many-to-many user–branch and
  student–class relationships.
- Built RBAC (roles, permissions, role-permission mapping) with JWT auth, login by email or national ID,
  and token-based forgot/reset-password workflows.
- Implemented multi-branch data isolation through custom request middleware that reads the user and branch
  from the JWT, so each user only accesses data in their assigned branches.
- Developed the student, teacher and parent modules (repository, service and API layers), with approval
  workflows, soft delete, parent–child linking rules and pagination. Contributed to the financial module.
- Built async email notifications (activation, password reset) with Celery + Redis and HTML templates.
- Wrote setup docs and a cross-platform run script (PostgreSQL, Redis, Celery worker), and used Docker
  Compose in development.
- Built React 19 + TypeScript dashboards for student and parent management (full CRUD) and the auth pages
  using TanStack Query, React Hook Form, Zod and Tailwind CSS.
- Delivered through Jira tickets, Git feature branches and GitHub PR reviews.

### IT Support Specialist, Orange International Company · Aug 2023 – Nov 2023 · Egypt, full-time, on-site [CV]
- Diagnosed and resolved hardware, software and connectivity issues for clients.
- Configured and managed IP addresses and network settings.
- Installed, configured and maintained operating systems and applications.
- Monitored systems and network operations to catch issues early.
- Collaborated with the IT team in a customer-focused way.

## Projects (verified scope)

| Project | Period | Team | Role | Stack | Links |
|---|---|---|---|---|---|
| Itkan Academy | Oct 2025 – | 5 devs | Freelance Full Stack (backend architecture lead) | FastAPI, async SQLAlchemy, asyncpg, PostgreSQL, Alembic, Pydantic, Celery, Redis, Docker, React 19, TS, TanStack Query, RHF, Zod, Tailwind | github.com/MohamedAbdrabou12/Itkan-Academy, …/Itkan-Academy-FE [GH] |
| Dar El-Rahman | — (undated in CV) | 3 | Full Stack | Angular 19, TS, Tailwind, Docker, Redis | github.com/MohamedAbdrabou12/Dar-ElRahman-FE |
| Book Nook | Jul – Aug 2025 | 6 | Full Stack | FastAPI, React, TS, PostgreSQL, Tailwind | github.com/Naira98/Book-Nook (**not** his account) |
| Learning Journey | Sep – Oct 2025 | 6 | Front-End | React 19, TS, Vite, Tailwind (CV also lists Zod; not found in the public repo, see C5) | github.com/AbdalhameedAhmed/learning-journey |
| CinemaHub | — | solo [GH: sole contributor] | — | React, Vite, Tailwind | mohamed-cinemahub.netlify.app |
| Online Examination System | — | co-developed [CV] | — | HTML5, CSS3, JS | examysystem.netlify.app |
| Inventory Management System (ITI) | 2025 | 3 | Built the products module (CRUD, Tailwind UI), deployed to PythonAnywhere | Django, PostgreSQL | github.com/MohamedAbdrabou12/inventory-management-system |
| DBMS in Bash (ITI) | 2025 | 2 | Co-built | Bash, Linux FS | github.com/MohamedAbdrabou12/DBMS-Bash |

Per-project contributions are detailed in `content/projects.json`. **Excluded claims:** the Book Nook
AI recommendation / pgvector work (not his). The `E-library` repo is a single-commit mirror of Book
Nook, so do not feature it.

## Education and training

| Program | Institution | Dates | Notes | Source |
|---|---|---|---|---|
| Bachelor of Business Administration | Helwan University | 2019 – 2023 | Grade B+. MIS/IT coursework: Python, C++, HTML/CSS/JS, SQL Server, OS, networking. Business: management, management accounting, sales, Excel and Power BI analysis | CV |
| Full Stack Web Development Using Python (Track) | Information Technology Institute (ITI), El Faiyum, hybrid | Mar 2, 2025 – Jul 25, 2025 (certificate; training began March 2025, certificate received Aug/Sep 2025 per owner, P005) | Python, Django, REST, React, PostgreSQL, Linux/Bash, Git, Docker, Agile. **Generative AI module:** AI code assistants, OpenAI API for chat and image generation, a RAG app with Django | CV, ITI |
| Front-End Development Diploma | Route Academy | 10/2023 – 01/2024 (certificate); CV says 2023 | HTML5, CSS3, JS, responsive design. Certificate of Achievement "for Outstanding Performance" | CV, ROUTE |

## Skills (from CV, no proficiency percentages)

- **Programming:** Python, JavaScript, TypeScript, SQL, Bash
- **Backend:** FastAPI, Django, SQLAlchemy (async), Alembic, Pydantic, Celery, REST APIs, JWT, RBAC, Middleware
- **Frontend:** React, Angular, HTML5, CSS3, Tailwind CSS, Bootstrap, Vite, TanStack Query, React Hook Form, Zod
- **Databases:** PostgreSQL, SQL Server, Redis, database design, data modelling
- **Tools / DevOps:** Docker, Docker Compose, Git, GitHub, Jira, Postman, Swagger/OpenAPI, Linux CLI
- **IT Support:** hardware/software troubleshooting, IP configuration, networking fundamentals, OS installation, system monitoring, Windows, Linux
- **Office / Business:** advanced Microsoft Office and Excel, administration, documentation, ERP-style and CRM-style systems

## AI capability, classified honestly

| Capability | Classification | Evidence |
|---|---|---|
| OpenAI API (chat, image generation) | Training (ITI GenAI module) | CV, ITI |
| RAG application (Django) | Training project | CV |
| AI code assistants | Training + daily practice | CV, this repository |
| Prompt engineering, context engineering, AI output review | Demonstrated practice | `docs/prompts/`, this project's history |
| LLM tool calling, RAG, provider abstraction | **This-project demonstration** (MIRA) | `backend/app/modules/ai_assistant` |
| MCP (Model Context Protocol) | **This-project demonstration** if implemented; not production experience | — |
| Agentic workflows | Independent exploration / this project | — |

## Role in this project (P002)

Product Owner, Project Initiator, Requirements Analyst, AI Workflow Director, Prompt Engineer,
Technical Decision Participant, Implementation Reviewer, Quality and Accuracy Reviewer,
Development Coordinator and Final Acceptance Authority. Claude Code is the implementation collaborator.
