<!-- Verbatim original of P004 (2026-12-09). One value is redacted: the candidate local
     PostgreSQL password, which P003 §3 forbids in prompt documentation. Nothing else is changed. -->

I want you to proceed with the following instructions and complete as much of the remaining project as possible. My priority is actual implementation, speed, and delivery — not repeatedly asking me for approval or stopping after every small task.

## 1. Email Notifications

- Send all website notifications directly to my email: `mohamedabdrabou840@gmail.com`.
- I do not require Resend or any specific external email provider.
- Use the simplest reliable solution available, preferably Gmail SMTP if possible.
- Do not let the lack of an external email provider or credentials block the development of the rest of the project.
- Complete the email notification system, including the queue, retry mechanism, and admin dashboard integration.
- Store all credentials securely in environment variables. Never hardcode secrets or commit them to Git.
- Do not claim that real email delivery is working until you successfully send and verify an actual email.

## 2. Admin Account

Create the admin account immediately using my known email address:

`cd backend`
`.venv\Scripts\python -m app.modules.admin.cli create-admin --email "mohamedabdrabou840@gmail.com"`

If a password is required, use a secure local input mechanism. Do not expose the password in source code, Git, logs, or public documentation.

Complete the account creation and test the login and admin dashboard.

## 3. LUMORA Project

- LUMORA is a **client project**, not a personal project.
- Update its classification throughout the portfolio and documentation to reflect that.
- Do NOT create or publish screenshots from a local version of the project.
- Do NOT use client photos, customer information, confidential data, or private business materials.
- Keep its status as **In Progress** unless completion is explicitly verified.
- Do not add a live demo or links that are not genuinely available.

## 4. PostgreSQL Database Setup

I want you to finish the database setup instead of leaving it pending.

Required configuration:

- PostgreSQL: 17
- Host: `localhost`
- Port: `5432`
- Username: `postgres`
- Database: `Portofoilo`

Follow this sequence:

1. First, try connecting with the password already configured in the existing environment or local settings.
2. If that fails, try `[REDACTED: temporary local password]` as a temporary password for the local development environment only.
3. If that also fails, inspect the available PostgreSQL installation, service status, authentication configuration, and existing local connection settings.
4. Try the available safe connection methods and complete the setup.

Important safety requirements:

- Do not delete any existing database.
- Do not reset or perform destructive database operations.
- Do not change the PostgreSQL password without checking whether other projects or applications depend on it.
- Never use `[REDACTED: temporary local password]` in production or any publicly accessible environment.
- If a manual action genuinely requires my intervention, tell me exactly what is needed and continue working on all unrelated tasks.

## 5. Faster and More Autonomous Execution

I want you to stop interrupting the workflow unnecessarily.

Follow this execution approach:

1. Inspect the current project state, Git status, branches, pull requests, and CI results.
2. Identify all remaining tasks and prioritize them based on dependencies and importance.
3. Implement tasks continuously without waiting for my approval on routine technical decisions.
4. Never allow a blocked email or database configuration task to stop unrelated development.
5. Use the available terminal, GitHub, browser automation, and testing tools to complete the work.
6. Test every feature after implementation and fix discovered issues before considering it complete.
7. Review all changes for security, accidental exposure of private information, secrets, and unnecessary files.
8. Create meaningful commits, push changes, and create or merge PRs when tests pass and repository policies permit it.
9. Never bypass branch protection, required reviews, authentication, or security controls.
10. Keep `docs/PROGRESS.md` and all relevant documentation updated.

## 6. Complete the Remaining Project Features

Continue implementing all outstanding requirements, especially:

- The AI-Assisted Software Engineering & Development Workflow profile section.
- The complete MIRA assistant and its integration with the portfolio's actual data and functionality.
- Design and UX improvements across desktop and mobile.
- Comprehensive testing, security, accessibility, and performance improvements.
- Docker configuration, application setup, deployment preparation, and documentation.
- Any remaining features or issues identified during your project audit.

A feature is NOT complete just because its code has been written. It must be tested and verified.

## 7. Reporting and Workflow

Do not send frequent progress messages that contain no meaningful completed work.

Continue working and provide concise reports after completing meaningful groups of tasks.

Each report should include:

- What was actually implemented.
- What was tested and the test results.
- Commit IDs and PRs created or merged.
- Anything that still requires credentials or direct intervention from me.
- The next concrete tasks.

**Final objective:** Complete as much of the portfolio as possible to a professional, production-ready standard. Do not stop because one configuration task is blocked. Find safe alternatives, continue with independent tasks, and keep progressing until all tasks that can be completed autonomously are finished.

Take ownership of execution, prioritize delivery, and avoid unnecessary interruptions.
