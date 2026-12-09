<!-- Verbatim original of P008 (2026-12-09). Nothing is redacted or changed. -->

I want YOU to handle the entire deployment process autonomously. I do not want you to simply give me instructions and ask me to manually create and configure everything.

Your responsibility is to take ownership of the deployment from the current project state until the website is live and verified.

## 1. Take Full Ownership of Deployment

You already prepared and merged the hosting configuration in PR #13 (`09973c8`).

Now execute the actual deployment.

Use all available tools:
- Browser automation / Chrome integration.
- GitHub integration.
- Local terminal and PowerShell.
- Repository configuration.
- Deployment dashboards and service APIs where available.
- Existing authenticated browser sessions.

Your target services are:

- Cloudflare Pages — Frontend hosting.
- Render — Backend hosting.
- Neon — PostgreSQL database.
- Resend — Email notifications.
- GitHub Actions — Deployment keep-alive workflow.

## 2. Account Creation and Authentication

First, inspect whether I already have authenticated sessions or existing accounts with these services.

Do not create duplicate accounts if existing ones can be used.

If an account is missing:
- Navigate to the official service.
- Use the available GitHub sign-in option where appropriate.
- Complete all steps that can be performed autonomously.
- Reuse existing authenticated sessions whenever possible.

If you encounter a mandatory human-only step, such as CAPTCHA, MFA, identity verification, email confirmation, OAuth consent, or a payment decision, stop only at that specific step and ask me to complete it.

Do not ask me to perform routine dashboard operations that you can execute yourself.

Do not bypass authentication, CAPTCHA, MFA, or security controls.

## 3. Neon Database

Handle the complete Neon configuration:

- Create the PostgreSQL database in Frankfurt.
- Use the free plan.
- Configure the database according to the project's existing schema and migrations.
- Obtain the correct connection string with pooling disabled, as required by the deployment configuration.
- Store it securely in the appropriate deployment environment.
- Never expose the connection string in chat, screenshots, logs, or Git.

Verify that the production backend can connect and apply database migrations successfully.

Do not delete or overwrite any existing database.

## 4. Resend Email Configuration

Configure Resend using my email:

`mohamedabdrabou840@gmail.com`

- Create or configure the account if necessary.
- Generate an API key if authorized and available.
- Configure the required environment variables in Render.
- Use the free tier.
- Respect Resend's sender verification restrictions.
- Do not claim email delivery works until a real test email is successfully received.

If Resend requires email confirmation or another action from me, request only that specific action.

Do not ask for my Gmail App Password again. The new deployment uses Resend, not Gmail SMTP.

## 5. Render Backend Deployment

Handle the complete Render setup:

- Connect the existing GitHub repository.
- Use the existing Blueprint configuration.
- Configure the Neon connection string.
- Configure the Resend API key.
- Configure the frontend site URL.
- Generate and securely configure `PROXY_SECRET`.
- Verify all required environment variables.
- Deploy the backend.
- Inspect deployment logs.
- Fix build, startup, database, migration, and health-check failures.

If the Blueprint requires a payment method or paid upgrade, do not proceed with payment. Use the documented free/manual alternative if available.

## 6. Cloudflare Pages Frontend Deployment

Handle the complete Cloudflare Pages configuration:

- Connect the existing GitHub repository.
- Root directory: `frontend`.
- Build command: `npm run build`.
- Output directory: `dist`.
- Configure:
  - `NODE_VERSION=22`
  - `VITE_SITE_URL`
  - `API_ORIGIN`
  - `PROXY_SECRET`

Connect it correctly to the Render backend.

Deploy the frontend and verify that the generated `pages.dev` address works.

## 7. GitHub Configuration

Configure the repository variable:

`SITE_URL`

Use the actual Cloudflare Pages URL.

Verify that the keep-alive workflow is enabled and operating correctly.

Review the workflow permissions and avoid exposing secrets in logs.

## 8. Production Admin Account

Once the backend and Neon database are operational:

Run the existing script:

`pwsh -File backend/scripts/remote-admin.ps1 -Email mohamedabdrabou840@gmail.com`

Use secure hidden input for the admin password and database connection string.

Do not expose credentials in chat or logs.

Verify that:
- The admin account is created in the production database.
- Admin login works.
- Session security works.
- The dashboard loads.
- Admin actions operate against the production database.

Do not create a default or publicly known admin password.

## 9. Full Live Production Verification

After deployment, do not stop at a successful build.

Test the actual live website:

- Homepage and all public pages.
- Frontend-to-backend API communication.
- Cloudflare proxy and shared-secret protection.
- PostgreSQL connectivity and migrations.
- Contact form submission.
- Actual email delivery to `mohamedabdrabou840@gmail.com`.
- MIRA in English and Arabic.
- Desktop and mobile responsiveness.
- Dark and light themes.
- Admin authentication and dashboard.
- Browser console and server logs.
- Health checks and error handling.

Fix all deployment-related issues you can resolve.

Do not report a service as operational unless you have verified it.

## 10. Work Autonomously — Minimize Interruptions

This is particularly important.

I do not want you to stop after every service and ask me what to do next.

Instead:

1. Inspect the current state.
2. Execute every available step.
3. Reuse authenticated sessions.
4. Configure all services you can access.
5. Verify each completed integration.
6. Continue immediately to the next task.
7. Keep a list of actions that genuinely require my interaction.

If human intervention is unavoidable, ask me for only the specific action needed. Do not ask me to repeat steps you have already completed.

While waiting for an authentication or confirmation step, continue working on independent deployment tasks.

Do not purchase anything, accept paid upgrades, or incur charges without my explicit approval.

Never put credentials in Git, source code, screenshots, or this conversation.

## 11. Final Deliverable

I expect you to deliver:

- A live Cloudflare Pages URL.
- A working Render backend.
- A connected production Neon database.
- A verified Resend integration.
- A working production admin account.
- A functioning GitHub keep-alive workflow.
- Successful production tests.
- Updated deployment documentation.
- Updated project progress and Git history.

Clearly distinguish between completed, deployed, tested, and verified components.

**I want you to execute the deployment, not teach me how to do it. Take ownership and complete every step that your available permissions allow. Only interrupt me when a genuine human-only authorization or verification is required. Start now.**
