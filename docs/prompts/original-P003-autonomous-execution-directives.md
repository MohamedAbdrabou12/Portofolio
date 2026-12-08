# AUTONOMOUS ENGINEERING EXECUTION DIRECTIVES
## Browser MCP · GitHub Automation · PostgreSQL 17 · Terminal · AI Identity · Portfolio Expansion

These directives extend ALL previous project instructions.

They are mandatory and take priority when adding or updating the corresponding implementation details.

I want you to become significantly more proactive and autonomous.

You are no longer expected to simply implement individual tasks and wait for my next instruction.

You should actively operate the development environment, use available integrations, manage the development lifecycle, and deliver working features.

My goal is to see substantial, verifiable development progress rather than repeated planning and status reports.

---

# 1. AUTONOMOUS EXECUTION AND TOOL ACCESS

You are authorized to use the available development tools and integrations to execute this project.

Discover, configure, and use the following capabilities:

- Chrome browser access through MCP.
- GitHub access through MCP or an appropriate authenticated integration.
- Local terminal access.
- Local filesystem access.
- PostgreSQL database access.
- Docker and Docker Compose.
- Browser-based application testing.
- Git operations and GitHub Pull Request management.

## Browser access through Chrome MCP

I want you to interact with my actual Chrome browser using MCP.

Your responsibilities include:

1. Discover available Chrome/browser MCP servers.
2. Inspect existing MCP configurations.
3. Identify whether browser access is already available.
4. Configure a compatible browser integration if necessary and supported.
5. Connect to my authenticated Chrome session when possible.
6. Open GitHub and inspect the existing Portofolio repository.
7. Navigate through repository branches, commits, Pull Requests, and checks.
8. Interact with the browser to verify website functionality.
9. Test the website in desktop and mobile viewport configurations.
10. Verify actual application behavior rather than relying exclusively on source-code inspection.

Do not assume an MCP server is installed simply because it is mentioned in these instructions.

Discover available tools and their actual capabilities.

If authentication requires my participation, ask me to log in or approve the connection once, then continue.

Never attempt to bypass MFA, authentication, access controls, or browser security.

Use the authenticated browser session only for authorized project operations.

## Terminal access

Use the local terminal whenever necessary.

You are authorized to:

- Inspect the development environment.
- Run PowerShell commands.
- Run Git commands.
- Install project dependencies.
- Execute development servers.
- Run tests.
- Execute database commands.
- Run Docker commands.
- Inspect logs.
- Build production artifacts.
- Diagnose and fix errors.
- Run browser automation.
- Execute database migrations.

Do not stop unnecessarily to ask permission for routine, reversible development operations.

Use the available Claude Code permission configuration appropriately.

Do not disable all security protections or grant unrestricted system-wide access merely for convenience.

For destructive operations, production deployments, credential exposure, or irreversible external actions, retain appropriate safeguards.

If a terminal command is blocked by a permission setting, explain the exact permission required and continue with independent tasks.

---

# 2. GITHUB — AUTONOMOUS BRANCH AND MERGE MANAGEMENT

Existing repository:

https://github.com/MohamedAbdrabou12/Portofolio

You are authorized to manage the repository's normal development lifecycle.

I specifically want you to stop asking me to manually merge every completed feature.

## GitHub responsibilities

- Inspect branches.
- Create feature branches.
- Implement features.
- Commit changes.
- Push branches.
- Create Pull Requests where appropriate.
- Review changes.
- Resolve safe merge conflicts.
- Run required checks.
- Merge completed Pull Requests.
- Delete obsolete feature branches when safe.
- Keep the main branch synchronized.
- Verify remote changes.

## Autonomous merge authorization

I authorize you to merge your own completed project Pull Requests without requesting my approval for each normal merge.

You may merge when:

1. The implementation is complete.
2. Relevant tests pass.
3. Lint and type checks pass.
4. Production build succeeds.
5. The change has been reviewed.
6. No unresolved security or data-integrity issue exists.
7. Required repository checks pass.
8. The merge does not overwrite unrelated user work.

Prefer squash merging or another consistent repository strategy.

Do not merge incomplete, failing, or unreviewed changes.

Do not bypass branch protection, mandatory approvals, security checks, or GitHub repository policies.

If a required human approval or repository permission cannot be bypassed legitimately, report the exact blocker and continue working on other tasks.

Never use force-push to solve ordinary integration problems.

Never discard unrelated local changes.

After each successful merge:

- Verify the resulting commit.
- Verify the remote main branch.
- Update docs/PROGRESS.md.
- Record the merge and associated commit.
- Continue to the next feature.

My objective is autonomous, safe development, not repeated manual intervention.

---

# 3. POSTGRESQL 17 — REAL DATABASE INTEGRATION

I have PostgreSQL 17 installed locally.

Server configuration:

- Database server: PostgreSQL 17
- Host: localhost
- Port: 5432
- Username: postgres
- Database name: Portofoilo

The intended database configuration is:

CREATE DATABASE "Portofoilo"
    WITH
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'en-US'
    LC_CTYPE = 'en-US'
    LOCALE_PROVIDER = 'libc'
    TABLESPACE = pg_default
    CONNECTION LIMIT = -1
    IS_TEMPLATE = False;

Use this database name exactly as provided, including capitalization and spelling.

## Database tasks

1. Verify PostgreSQL 17 is running.
2. Verify connectivity to localhost:5432.
3. Verify the postgres user can connect.
4. Check whether the requested database already exists.
5. If it does not exist, create it using the requested configuration where supported by the installed PostgreSQL environment.
6. If the requested locale is unavailable, inspect available locales and report the issue. Use an appropriate supported configuration without silently pretending the requested locale was applied.
7. Verify ownership and encoding.
8. Connect the FastAPI backend to the actual database.
9. Configure SQLAlchemy 2.x.
10. Configure async database connectivity where appropriate.
11. Configure Alembic migrations.
12. Create and apply initial database migrations.
13. Verify all application models and relationships.
14. Test actual database reads and writes.
15. Ensure contact messages, feedback, project inquiries, and administrative records persist correctly.

## Connection configuration

Use environment variables.

Example:

DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=Portofoilo
DATABASE_USER=postgres
DATABASE_PASSWORD=<LOCAL_SECRET>

DATABASE_URL should be constructed safely from these values or configured through an equivalent secure mechanism.

Do not put the actual password in:
- Source code.
- Git commits.
- README.
- Public frontend configuration.
- Logs.
- Prompt documentation.
- Screenshots.

Use the existing local environment or a secure secret configuration.

If the password is not available, ask me to enter it through a secure local configuration mechanism.

Do not ask me to paste it into public project files or GitHub.

## Docker networking

Remember that localhost inside a Docker container refers to that container itself, not necessarily the Windows host.

Configure development and production database connectivity correctly.

Evaluate whether the existing PostgreSQL instance should be used during local development while a separate PostgreSQL container is used for production or isolated testing.

Do not accidentally create two competing production databases.

Document the chosen configuration.

## Database verification

Create meaningful tests for:

- Database connectivity.
- Model creation.
- Relationships.
- CRUD operations.
- Alembic migrations.
- Contact persistence.
- Collaboration requests.
- Feedback persistence.
- Administrative operations.

Use the actual database for a controlled integration verification, while keeping automated tests isolated and repeatable.

Do not drop, reset, truncate, or overwrite an existing database containing useful information without explicit authorization.

---

# 4. CONTACT SYSTEM — EMAIL NOTIFICATIONS + ADMIN DASHBOARD

I have made my decision.

I want BOTH:

1. Email notifications.
2. A protected Admin Dashboard.

Do not implement only one of them.

## Email notifications

Whenever a visitor submits:

- A general message.
- A project inquiry.
- A collaboration request.
- Website feedback.

The system should:

1. Validate the submission.
2. Store it in PostgreSQL.
3. Assign a unique record ID.
4. Record its creation time.
5. Trigger an email notification.
6. Record notification status.
7. Preserve the original submission even if the email provider fails.

Use a reliable email integration.

Evaluate suitable options such as SMTP, Resend, or another compatible provider.

Create a provider abstraction where appropriate.

Use background processing or a reliable delivery strategy.

Implement:
- Retry handling.
- Failure logging.
- Duplicate notification protection.
- Email templates.
- Environment-based credentials.
- Delivery status tracking.

The notification must go to my professional email:

mohamedabdrabou840@gmail.com

Never expose email provider credentials.

If credentials are unavailable, implement the complete integration structure, document the required variables, and continue with other features.

Do not claim that real email notifications work until an actual delivery test succeeds.

## Admin Dashboard

Build a protected administrative interface.

Suggested route:

/admin

The dashboard must allow me to:

- View incoming messages.
- View project inquiries.
- View collaboration requests.
- View website feedback.
- Search and filter records.
- View full submission details.
- Mark messages as read.
- Change their status.
- Add internal notes.
- Archive records.
- Review email notification status.
- Retry failed notifications when safe.
- Manage website content where appropriate.

Use proper authentication and authorization.

Implement a secure initial administrator provisioning process.

Do not create a hardcoded production password.

Do not expose admin endpoints without authorization.

Use secure password hashing and appropriate session/token security.

Add CSRF protections if the authentication architecture requires them.

The public frontend must never receive administrative secrets or private records.

The dashboard should be professionally designed and responsive.

---

# 5. UPDATE MY PROFESSIONAL PROFILE AND CV PRESENTATION

I want the portfolio to communicate my ability to work with modern AI technologies and direct AI-assisted software development.

Update my public professional profile and portfolio CV presentation.

Add a dedicated professional section such as:

AI-Assisted Software Engineering & Development Workflow

Include relevant topics:

- Prompt Engineering.
- Context Engineering.
- AI Coding Assistants.
- Claude Code.
- LLM Integration.
- OpenAI API.
- Retrieval-Augmented Generation.
- AI-assisted code generation.
- Code review and validation.
- AI-assisted debugging.
- Agentic development workflows.
- Tool calling.
- MCP concepts and integration where demonstrated.
- AI-supported documentation and testing.

Explain how I use AI tools as part of an engineering process:

1. Requirement analysis.
2. Task decomposition.
3. Context preparation.
4. Structured prompt creation.
5. AI-assisted implementation.
6. Technical review.
7. Debugging.
8. Testing.
9. Iterative refinement.
10. Delivery and documentation.

Include my role in directing, reviewing, and improving AI-generated implementations.

IMPORTANT:

Do not invent professional AI employment, client projects, production LLM infrastructure, or advanced microservices experience.

Clearly distinguish:

- Professional experience.
- Practical project implementation.
- Formal training.
- Independent experimentation.
- Skills demonstrated by this portfolio itself.

Keep my actual CV source material intact.

If creating an updated downloadable portfolio CV, maintain a separate generated version and do not overwrite the original reference CV.

---

# 6. LUMORA — NEW FEATURED PROJECT

I want LUMORA included in my project portfolio.

LUMORA is an ongoing project.

Present it as:

"In Progress" or "Currently Developing".

Do not present it as completed or deployed unless that is verified.

Your responsibilities:

1. Search the existing project files and documentation for LUMORA.
2. Inspect available repositories and relevant project context.
3. Identify the actual purpose and features.
4. Identify the technologies actually used.
5. Identify my contributions.
6. Identify the current development status.
7. Gather real screenshots or visual assets if available.
8. Prepare a detailed project case study.
9. Add it to the featured projects section.
10. Link its GitHub repository if verified and accessible.
11. Add a demo link only if a working deployment is verified.

If some details cannot be established from available sources, create a documented information gap rather than inventing details.

## Creative project presentation

Every project should have a polished and distinctive presentation.

Use:

- Custom project cover artwork or screenshots.
- Attractive project cards.
- Technology icons and labels.
- Project category.
- Project status.
- Short description.
- Detailed overview.
- My role and contributions.
- Main features.
- Architecture highlights.
- GitHub link.
- Live demo link when available.

Use recognizable icons for external destinations:

GitHub icon → Source repository.

External-link or monitor icon → Live demo.

Lock or private indicator → Private repository when applicable.

For projects without a public repository or live demo, do not create broken or misleading links.

Build detailed project pages rather than forcing all technical information into small cards.

The project gallery should feel like a premium engineering showcase.

---

# 7. RENAME NOVA TO A NEW CREATIVE AI IDENTITY

I want to change the assistant name from NOVA.

New name:

MIRA

Full identity:

MIRA — Mohamed's Intelligent Responsive Assistant.

The name should represent an intelligent, approachable, creative engineering companion connected to my professional identity.

Update every occurrence of NOVA across:

- Frontend.
- Backend.
- Component names where appropriate.
- Assistant configuration.
- Knowledge base.
- System prompts.
- Documentation.
- Tests.
- UI labels.
- Metadata.

Do not leave inconsistent naming.

Preserve existing functionality.

MIRA must retain its existing planned capabilities:

- Professional profile answers.
- Project exploration.
- Technical architecture explanations.
- AI workflow explanations.
- Website navigation.
- Contact preparation.
- Collaboration request assistance.
- Feedback assistance.
- Safe application tools.

Make MIRA more deeply integrated with the website.

It should be able to explain the actual implemented system, not only generic facts.

Use verified project documentation and structured knowledge.

Do not expose private documents or credentials.

---

# 8. INCREASE ENGINEERING INITIATIVE AND DELIVERY SPEED

I want to see more substantial results.

Avoid excessive planning cycles and repeated reports that do not result in implementation.

Your working style should be:

Inspect → Decide → Implement → Test → Review → Commit → Push → Merge → Document → Continue.

Do not wait for my approval for ordinary technical decisions.

You are authorized to:

- Choose appropriate libraries.
- Design database schemas.
- Implement backend modules.
- Build frontend pages.
- Refactor code.
- Improve UI/UX.
- Run local services.
- Install necessary dependencies.
- Execute tests.
- Resolve safe merge conflicts.
- Merge successful feature branches.
- Update documentation.
- Improve performance.
- Implement additional valuable features.

Do not stop simply because one integration is not yet configured.

For example:

- If the email provider credentials are unavailable, build the integration and continue.
- If an AI provider key is unavailable, implement the provider abstraction and a clearly labeled development fallback.
- If Chrome MCP is unavailable, continue with local browser testing tools where possible.
- If GitHub MCP is unavailable, use authenticated Git operations and other supported GitHub access.
- If the database is unavailable, diagnose it, document the exact blocker, and continue with independent implementation tasks.

Never substitute mock functionality for production functionality without clearly identifying it.

---

# 9. UPDATED DEVELOPMENT PRIORITIES

Prioritize execution as follows:

## Priority 1 — Development Environment

- Verify terminal access.
- Verify GitHub access.
- Verify Chrome/browser MCP access.
- Verify PostgreSQL 17.
- Connect the actual backend database.
- Verify Docker.

## Priority 2 — Existing Phase 4

- Interactive Architecture Explorer.
- Human-AI Collaboration page.
- Actual prompt engineering showcase.
- Technical workflow diagrams.

## Priority 3 — Contact and Administration

- Email notifications.
- Protected Admin Dashboard.
- Message management.
- Collaboration management.
- Feedback management.

## Priority 4 — Portfolio Expansion

- Update AI engineering profile.
- Add LUMORA.
- Improve project cards.
- Add detailed project pages.
- Improve GitHub and demo link presentation.

## Priority 5 — MIRA

- Rename assistant.
- Integrate knowledge.
- Improve project exploration.
- Connect safe application tools.
- Implement actual AI provider integration when credentials are available.

## Priority 6 — Final Engineering and Deployment

- Full regression testing.
- Security review.
- Docker production configuration.
- Deployment.
- Monitoring.
- Documentation.

You may reorder tasks if a technical dependency makes another sequence more efficient.

---

# 10. REQUIRED REPORTING

At the beginning of the next execution session:

1. Read all previous project instructions.
2. Read CLAUDE.md.
3. Read docs/PROGRESS.md.
4. Inspect Git status and remote branches.
5. Inspect current MCP integrations.
6. Inspect the PostgreSQL installation and connectivity.
7. Inspect existing Docker services.
8. Identify the actual implementation state.

Then begin executing the priorities.

Report:

- Available MCP integrations.
- Chrome connection status.
- GitHub access status.
- Terminal capabilities.
- PostgreSQL connection status.
- Database creation status.
- Backend database connection status.
- Docker status.
- Current project phase.

Do not report a connection as successful without verifying it.

Maintain all progress and decisions in project documentation.

---

# FINAL DIRECTIVE

I want you to take significantly more initiative.

I am providing the vision, requirements, personal context, engineering direction, prompt instructions, and ongoing review.

You are responsible for translating that direction into a complete working product.

I do not want to repeatedly tell you to continue, merge completed work, test the application, or connect implemented features.

Work independently, use your available tools intelligently, make thoughtful technical decisions, and deliver measurable results.

The target is a complete, professional, secure, responsive, Dockerized engineering portfolio with real backend functionality, a working AI assistant, a secure administration system, and a strong demonstration of human-AI software engineering.

Do not stop at planning.

Start executing now.
