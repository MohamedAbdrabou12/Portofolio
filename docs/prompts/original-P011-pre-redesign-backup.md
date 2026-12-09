<!-- Verbatim original of P011 (2026-12-10, sent while P010 was in progress). Nothing is redacted or changed. -->

Before making ANY changes to the project, I need you to create a complete and reliable backup of the current working version.

This is a mandatory prerequisite for the redesign.

## Backup requirements

1. Create a full backup of the project exactly as it exists right now, before starting the redesign or modifying any files.

2. Save it as a compressed ZIP archive with a clear name, for example:

`MOHAMED_AI_BACKUP_PRE_REDESIGN_2026-12-10.zip`

3. Store the backup OUTSIDE the project directory so that future code changes, cleanup scripts, Git operations, or deployment processes cannot accidentally modify or delete it.

4. Include:
   - Complete frontend source code.
   - Complete backend source code.
   - All project assets and images.
   - Configuration and infrastructure files.
   - Database migration files and seed files.
   - Documentation and project instructions.
   - Tests and test configuration.
   - Deployment scripts and relevant configuration.
   - Current Git metadata and commit history, preferably through a separate Git bundle.

5. Preserve the exact current Git state:
   - Current branch.
   - Current commit SHA.
   - Any uncommitted changes.
   - Any untracked project files.
   - Current deployment-related configuration.

6. Do NOT include:
   - API keys.
   - Passwords.
   - `.env` files containing secrets.
   - Authentication tokens.
   - Private credentials.
   - `node_modules`, virtual environments, caches, or generated build folders unless they are genuinely required to restore the project.

7. Create a separate backup manifest containing:
   - Backup date and time.
   - Current branch and commit SHA.
   - Included directories and important files.
   - Excluded sensitive files.
   - Backup archive size.
   - SHA-256 checksum.
   - Any limitations or files that could not be backed up.

8. Verify the ZIP archive:
   - Test archive integrity.
   - Confirm important frontend and backend files are present.
   - Confirm migrations, assets, documentation and tests are included.
   - Verify the checksum.

9. Keep the backup untouched throughout the redesign.

## Git safety

Before starting implementation, create a dedicated Git checkpoint branch and a clearly identifiable backup tag for the current state, without overwriting existing branches or tags.

Do not reset, force-push, rewrite history, or delete the original stable state.

## Restoration requirement

The backup must be sufficient to restore the project to its exact pre-redesign source-code state.

Also document the precise restoration procedure in a separate file outside the project directory.

If practical, verify the restoration procedure using a separate temporary copy without modifying the original project.

## Final instruction

Do not start the redesign until the backup has been successfully created and verified.

First report:
- Exact backup ZIP location.
- Backup size.
- SHA-256 checksum.
- Git checkpoint branch and tag.
- Backup verification result.

Only after all checks pass should you proceed with the redesign.
