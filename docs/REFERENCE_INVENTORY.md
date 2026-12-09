# Reference Inventory

Original reference materials supplied by Mohamed. They are **project inputs**, not website assets.

- **Location:** `../Referances/` (sibling of the repository root, spelled as supplied). It is outside
  the Git working tree, so originals can never be committed by accident. `.gitignore` also blocks
  `references/` and `Referances/` in case they are ever moved inside.
- **Rule:** originals are never modified, renamed, deleted or served. Only optimized, approved
  derivatives are placed in `frontend/public/assets/`.
- **Inventory date:** 2026-12-09 (Phase 0).

## Files

| # | File | Type | Purpose | Information provided | Used in | Public? |
|---|---|---|---|---|---|---|
| 1 | `Mohamed_Abdrabou_Master_CV_Photo.pdf` | PDF 1.7, 2 pages, 159 KB | Master CV | Identity, title, summary, skills, experience (Itkan freelance, Orange IT support), projects, education, languages, public contacts, photo | `docs/USER_PROFILE.md`, `content/*.json`, MIRA knowledge base | **Yes, as a download.** The owner requested a "Download CV" feature. It contains only approved public contacts (UAE number, email, links) and no private fields. Copied unmodified to `frontend/public/cv/Mohamed_Abdrabou_CV.pdf` |
| 2 | `Mohamed Abdrabou.png` | PNG 1254×1254 RGB, 1.8 MB | Professional headshot | Visual identity | Hero / About | **Yes** (owner: "use my supplied photo professionally"). Optimized to WebP/AVIF at 3 sizes |
| 3 | `ITI certificate.png` | PNG 1448×1086 RGB, 1.4 MB | Certificate of completion | ITI "Full Stack Web Development Using Python Track", **Mar 2 – Jul 25, 2025** | About / Education / Credentials | **Yes** (owner: "use the actual uploaded ITI certificate"). Optimized WebP |
| 4 | `Route Certificate.png` | PNG 1221×864 RGBA, 1.5 MB | Certificate of achievement | Route Academy Frontend Diploma, **10/2023 – 01/2024**, "for Outstanding Performance", dated 30/1/2024 | Education / Credentials | **Yes**, assumed by analogy with the ITI certificate (a public credential). *Owner to confirm.* Optimized WebP |
| 5 | `info.txt` | Text, 400 B | Contact details | UAE phone/WhatsApp, **Egyptian phone (private)**, email, Microsoft/Teams account (same email), LinkedIn, GitHub, location (Dubai) | `docs/USER_PROFILE.md` | **Partially.** Egyptian number: never. Teams account: not published (same email anyway) |

## External sources inspected (read-only)

| Source | Findings | Used? |
|---|---|---|
| `github.com/MohamedAbdrabou12` (18 repos, 12 public) | See the repository classification below | Public metadata only |
| `https://www.sequenx.com/` | Design/IA reference: numbered sections, two-line headlines with an emphasized second line, process steps, repeated "Let's talk" CTAs, uppercase eyebrow labels | Inspiration only. No branding, text, images or layout copied |

### GitHub repository classification

| Repo | Visibility | Class | Notes |
|---|---|---|---|
| Itkan-Academy | public | **Main** | Backend. Mohamed is the top contributor (30 commits) |
| Itkan-Academy-org | public | Duplicate | Same history as Itkan-Academy. Not featured separately |
| Itkan-Academy-FE | public | Main (supporting) | Team frontend |
| Dar-ElRahman-FE | public | **Main** | Angular `^19.1.2` (README boilerplate says 16.2.4; package.json is authoritative). NklTsl (team lead) is the majority contributor |
| inventory-management-system | public | Supporting (ITI) | Team of 3. Mohamed is the top committer |
| DBMS-Bash | public | Supporting (ITI) | Co-built with a teammate |
| CinemaHub | public | Supporting | Live on Netlify |
| Examination_System | public | Supporting | Live on Netlify, co-developed |
| E-library | public | **Excluded** | Single-commit mirror of Book Nook. Describes an AI recommendation feature that is *not* Mohamed's work |
| LUMORA-ELITE-FITNESS | public | **Featured, In progress** (P003 §6) | Not in CV. Facts taken only from the repo (README, PROJECT_MASTER.md verified 2026-12-02, PR history: commits co-authored with Claude). No screenshots exist (client media is kept out of Git by policy) and it is not deployed, so there is no cover image or demo link. **Client project** (owner, P004 §3). No screenshots of local builds, client photos or business materials may be published |
| Portofolio | public | This project | — |
| Job_Tracker_UAE, wedding, NourPortfolio, Nourhan.B.D, Examination_System_Project, Login_Rejestration_form, My_Portfolio | **private** | Not published | Private repos are never referenced publicly without permission |

## Conflicts

| ID | Topic | Source A | Source B | Resolution used | Status |
|---|---|---|---|---|---|
| C1 | ITI training dates | CV: Mar 2025 – Sep 2025 | Certificate: Mar 2 – Jul 25, 2025 | Display **"Mar 2025 – Jul 2025"**. Owner (P005 §1): training started March 2025, certificate received Aug/Sep 2025; the certificate states the program ran Mar 2 – Jul 25, 2025 and shows no issue date, so no issue date is published | Resolved (P005) |
| C2 | Route Academy dates | CV: 2023 | Certificate: 10/2023 – 01/2024 | Display **"Oct 2023 – Jan 2024"** (owner confirmed in P005 §1) | Resolved (P005) |
| C3 | Dar El-Rahman Angular version | README: Angular CLI 16.2.4 | package.json: `^19.1.2`; CV: Angular 19 | Angular 19 | Resolved |
| C5 | Learning Journey validation | CV: React 19, TS, Vite, Tailwind, **Zod**; content said "shared Zod schemas" and "both front ends" | Public repo: no Zod in either app; validation is hand-written; Mohamed built the pro app's auth pages, shared TS contracts in `/schemas`, dark mode and labels in both apps; his auth service file was replaced by teammates' React Query hooks | Zod restored in the stack and in the sign-up/login validation contribution; the shared /schemas folder is still described as plain TypeScript types | **Resolved 2026-12-09: owner confirmed he used Zod** (P007) |
| C6 | Book Nook cart/checkout | Content: "built … cart and checkout" | Repo: pages created by a teammate (`c20e24a`); Mohamed's `26a163b` refactored their UI | "Refactored the cart and checkout UI" | Resolved |
| C7 | Dar El-Rahman backend work | CV: architecture, data models, migrations, middleware, branch management, auth, Docker, Redis notifications, password-reset emails | Public repo is frontend only; backend repo is private | Kept (CV is a source of truth) and labelled on the page as not publicly verifiable | Resolved |
| C4 | Prompt mentions `references/` | P002: `references/` in project root | Actual: `../Referances/` outside the repo | Use the actual location. It is safer because it is outside the repo | Resolved |
