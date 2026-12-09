<!-- Verbatim original of P009 (2026-12-09). Nothing is redacted or changed. -->

The Render deployment is blocked because Render requires payment information, and I will NOT provide any credit/debit card details or enable paid services.

I have also successfully created the production Admin account using the remote-admin script. Do not ask me to create it again. Verify that the account exists and that the production authentication flow works.

## Your mission: Finish the entire MOHAMED.AI portfolio deployment

Take ownership of completing the remaining deployment and verification work. Work autonomously using the tools, repository access, connected integrations, and credentials already available to you.

### 1. Replace Render with a genuinely free, no-card backend host

- Do not use Render again.
- Research currently available hosting providers and their official documentation.
- Find the most suitable provider that:
  - Supports our existing FastAPI backend and Docker deployment, or a safe compatible deployment method.
  - Does not require adding a credit/debit card.
  - Has a genuinely usable free tier.
  - Can connect to our existing Neon PostgreSQL database.
  - Supports environment variables, HTTPS, health checks, and application logs.
- Evaluate compatibility with our existing architecture before choosing.
- Prefer a solution that minimizes changes to the existing backend.
- Consider Hugging Face Spaces and other legitimate no-card alternatives, but verify their current limitations rather than assuming they meet our needs.
- Do not migrate or replace Neon unless technically necessary.
- Do not introduce paid services, subscriptions, billing activation, or unexpected costs.

If an account authorization, signup, email verification, CAPTCHA, or MFA step is unavoidable, stop only at that specific human action and tell me exactly what I need to do. Continue automatically after access becomes available.

### 2. Complete backend deployment

After selecting the host:

- Deploy the existing FastAPI backend.
- Configure all required production environment variables using the existing secure secrets workflow.
- Reuse the existing Neon database and its completed migrations.
- Configure the correct production CORS origins.
- Configure the Cloudflare Pages API proxy to point to the new backend.
- Verify `/api/live` and other relevant health endpoints.
- Confirm that the frontend can communicate with the backend.
- Configure a keep-alive mechanism only if it is genuinely useful and permitted by the selected provider.
- Never expose secrets in logs, source code, Git commits, or frontend bundles.

### 3. Verify the Admin account

The production Admin account has already been created.

- Verify its existence without exposing its password.
- Verify the login, session, CSRF protection, logout, and protected admin routes.
- Do not create duplicate accounts.
- Do not reset credentials unless an actual problem requires it.
- If manual authentication is necessary, ask me only for the specific action that cannot be performed autonomously.

### 4. Finish Resend email integration

The Resend sending-only API key has already been saved through the secure secret-saving script.

- Verify that the backend reads the correct `resend_api_key` secret.
- Verify sender configuration and domain restrictions.
- Check the existing email queue and retry logic.
- Test the contact form end to end after backend deployment.
- Confirm whether Resend accepts the message and whether delivery can actually be verified.
- Do not claim successful delivery based only on API acceptance.

### 5. Fix all remaining deployment issues

Previously identified:
- The Cloudflare Pages website is live at https://mohamed-ai.pages.dev.
- Neon is migrated and seeded.
- The Cloudflare Pages `/api` proxy was not configured.
- A deployment fix exists on branch `fix/pages-deploy` and may still need to be pushed and merged.

Inspect the actual repository state before acting.

- Push and merge valid pending fixes.
- Resolve deployment-related failures.
- Keep the main branch stable.
- Do not overwrite unrelated work.
- Do not expose private files, credentials, or local configuration.
- Update deployment documentation and progress records to reflect what actually happened.

### 6. Full production QA

Do not stop when the backend merely starts.

Test the actual public website:

- Homepage and all project pages.
- Desktop and mobile layouts.
- English and Arabic, including RTL.
- MIRA assistant and contextual answers.
- Contact form validation and successful submission.
- Email notification flow.
- Admin login and dashboard.
- Protected routes and session security.
- API proxy and backend connectivity.
- Security headers, sitemap, and robots.txt.
- Browser console and network errors.
- Backend logs and database connectivity.

Run the relevant automated tests, linting, type checks, and production builds. Fix regressions caused by deployment changes.

### 7. Completion requirements

I want a working deployed portfolio, not another deployment plan.

Continue until all tasks that can be completed with existing access are finished.

Do not stop to ask me for routine approvals or confirmations. Do not ask me to perform technical steps that you can safely perform yourself.

Only interrupt me for an unavoidable human action such as account authorization, MFA, CAPTCHA, email verification, or a provider restriction that genuinely requires my intervention.

Never:
- Add payment information.
- Activate a paid plan.
- Purchase a domain or service.
- Create unexpected recurring costs.
- Invent successful tests or deployment results.
- Claim that a feature works without testing it.

When finished, provide a concise final report containing:
1. The selected hosting provider and why it was chosen.
2. The actual public backend URL.
3. The frontend/API connection status.
4. Admin authentication verification.
5. Resend/contact form test results.
6. MIRA production test results.
7. Automated test results.
8. Remaining blockers, if any.
9. Commits and branches updated.

Start by inspecting the current repository, available credentials, connected services, and deployment state. Then execute the work. Do not merely explain what I should do.
