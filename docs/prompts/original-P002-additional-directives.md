# ADDITIONAL MASTER DIRECTIVES — PROJECT OWNERSHIP, REFERENCES, PROMPT ENGINEERING & DOCUMENTATION

These instructions extend the previous MASTER PROJECT INSTRUCTIONS and are mandatory.

They add important requirements regarding project references, my personal role, prompt engineering documentation, README presentation, and the overall creative direction.

Do not replace the previous instructions. Combine both sets into one consistent project specification.

---

# 1. REFERENCES DIRECTORY — PRIMARY SOURCE MATERIAL

I have created a dedicated directory in the project root named:

`references/`

This directory contains my original reference materials, including:

- My Master CV (PDF).
- My personal photograph.
- My ITI certificate.
- My personal information file.
- Additional images, documents, and reference materials.

IMPORTANT:

You MUST discover, inspect, and understand the complete contents of the `references/` directory before implementing portfolio content.

Do not assume its exact filenames. Inspect the directory and identify every available file.

Treat this directory as the primary source of truth for my identity, professional background, verified experience, education, contact details, and visual assets.

## Reference handling rules

1. Read the CV completely, including both pages and any relevant visual content.
2. Inspect my photograph and certificate.
3. Read the personal information file.
4. Identify any additional documents and assets.
5. Extract verified information into a structured internal project knowledge document.
6. Cross-reference portfolio content against the original materials.
7. Preserve the original reference files.
8. Never modify, rename, delete, or overwrite original reference files without explicit authorization.
9. Never expose private reference documents through public static URLs or public API endpoints.
10. Use my supplied photograph and certificate professionally where appropriate.
11. Do not fabricate missing information.
12. If two reference sources conflict, document the conflict and ask me when it materially affects public information.

Create:

`docs/REFERENCE_INVENTORY.md`

This document must contain:
- Every discovered reference file.
- Its file type.
- Its purpose.
- What information it provides.
- Where its information is used.
- Whether it is approved for public presentation.

The references directory is for project inputs, not public website assets.

Create a separate organized public asset directory for approved and optimized website assets.

Never copy private personal documents into the public frontend.

---

# 2. MY ROLE — PRODUCT OWNER & HUMAN ENGINEERING DIRECTOR

An extremely important requirement:

The project must accurately represent my actual involvement in directing, planning, reviewing, and improving the development process.

I am not simply requesting an AI tool to generate a website.

I am actively participating as the project's:

- Product Owner.
- Project Initiator.
- Requirements Analyst.
- AI Workflow Director.
- Prompt Engineer.
- Technical Decision Participant.
- Implementation Reviewer.
- Quality and Accuracy Reviewer.
- Development Coordinator.
- Final Acceptance Authority.

My responsibilities include:

1. Defining the vision and objectives.
2. Explaining requirements and expected behavior.
3. Breaking down large objectives into manageable tasks.
4. Preparing detailed prompts and structured instructions.
5. Providing technical context and project references.
6. Directing Claude and other AI development tools.
7. Reviewing proposed architectures and implementation plans.
8. Evaluating generated code and functionality.
9. Identifying missing requirements, errors, and inconsistencies.
10. Requesting corrections and improvements.
11. Following implementation progress.
12. Reviewing completed features and their test results.
13. Participating in technical decisions.
14. Approving significant milestones.
15. Ensuring the final result matches the intended quality and requirements.

AI tools support the implementation process, but I retain responsibility for project direction, engineering judgment, verification, and final acceptance.

IMPORTANT:

Represent my involvement truthfully.

Do not claim that I personally wrote every line of code if AI tools contributed to implementation.

Do not claim that I independently implemented a technology or architecture merely because it exists in this project.

Instead, clearly demonstrate my ability to:
- Engineer effective prompts.
- Direct AI-assisted development.
- Manage complex development workflows.
- Review and validate AI-generated implementations.
- Understand system architecture.
- Coordinate technical execution.
- Identify and resolve problems.
- Maintain quality and technical accuracy.

This is a key part of my professional identity.

---

# 3. PROMPT ENGINEERING DOCUMENTATION — MANDATORY

I want my prompts to become part of the project's documentation and demonstrate my practical ability to work with AI development tools.

Create a dedicated directory:

`docs/prompts/`

Create and maintain the following files:

`docs/prompts/00-PROMPT-INDEX.md`

`docs/prompts/01-PROJECT-VISION.md`

`docs/prompts/02-REQUIREMENTS-AND-PLANNING.md`

`docs/prompts/03-ARCHITECTURE-AND-FOUNDATION.md`

`docs/prompts/04-UI-UX-AND-DESIGN.md`

`docs/prompts/05-FRONTEND-DEVELOPMENT.md`

`docs/prompts/06-BACKEND-DEVELOPMENT.md`

`docs/prompts/07-AI-AND-NOVA.md`

`docs/prompts/08-TESTING-AND-QUALITY.md`

`docs/prompts/09-DOCKER-AND-DEPLOYMENT.md`

`docs/prompts/10-REVIEW-AND-OPTIMIZATION.md`

`docs/prompts/11-FUTURE-ENHANCEMENTS.md`

## Prompt preservation rules

1. Preserve the original master prompt I provided.
2. Preserve the additional instructions I provide.
3. Maintain the prompts in chronological order.
4. Assign each prompt a unique ID.
5. Record the date and development phase.
6. Record the purpose of each prompt.
7. Record the expected output.
8. Record the actual implementation outcome when known.
9. Link prompts to the corresponding features, Git commits, and documentation where possible.
10. Keep original prompts distinguishable from AI-generated suggestions.

Never silently rewrite my original prompts.

If you improve a prompt, preserve the original version and store the improved version separately.

## Prompt index format

The index should include:

- Prompt ID.
- Prompt title.
- Date.
- Development phase.
- Objective.
- Related feature.
- Status.
- Related commit, when available.

Use statuses such as:
- Planned.
- Submitted.
- In Progress.
- Implemented.
- Verified.
- Superseded.

The purpose is to build a chronological, auditable record of how I direct AI tools throughout a real software project.

---

# 4. README.MD — SHOWCASE THE HUMAN + AI ENGINEERING PROCESS

The root `README.md` must be exceptionally professional.

It should not be a generic installation guide.

It must introduce the project, its architecture, its functionality, and my actual role in its development.

Include these sections:

1. Project Introduction.
2. Vision and Objectives.
3. About Mohamed Abdrabou.
4. My Role as Product Owner and AI Workflow Director.
5. Human-AI Collaboration Methodology.
6. Prompt Engineering and Context Management.
7. AI-Assisted Development Workflow.
8. Architecture Overview.
9. Technology Stack.
10. NOVA AI Assistant.
11. Core Features.
12. Project Structure.
13. Backend Architecture.
14. Frontend Architecture.
15. Database Design.
16. API Documentation.
17. Docker Setup.
18. Local Development.
19. Testing and Quality Assurance.
20. Security and Privacy.
21. Deployment.
22. Prompt Engineering Documentation.
23. Development Roadmap.
24. Engineering Decisions.
25. Future Improvements.
26. Contact and Professional Links.

## Dedicated section: My Role in the Project

Explain that I initiated and directed this project, defined its objectives, prepared structured prompts, supplied reference materials, participated in architecture and implementation decisions, reviewed AI-generated outputs, requested refinements, followed progress, and validated completed features.

Explain that Claude Code and other AI development tools are implementation collaborators under my direction.

Highlight the importance of human judgment, technical understanding, prompt quality, contextual guidance, iterative review, and testing.

## Dedicated section: Human-AI Engineering Workflow

Present the actual development process as a clear workflow:

Vision → Requirements → Context Engineering → Prompt Design → AI-Assisted Implementation → Human Review → Testing → Refinement → Git Commit → Deployment.

Create a professional diagram illustrating this process.

Use actual project evidence where possible.

Do not fabricate review statistics, productivity improvements, or AI performance metrics.

The README must distinguish completed functionality from planned features.

Use real screenshots and architecture diagrams as they become available.

---

# 5. THE PROJECT MUST SHOWCASE MY AI ENGINEERING CAPABILITIES

I want visitors to understand that I know how to work effectively with modern AI tools.

Create a dedicated Human-AI Collaboration section.

It should demonstrate:

- Structured prompt creation.
- Context engineering.
- Breaking complex requirements into tasks.
- Multi-step AI-assisted implementation.
- Code generation and review.
- Debugging and iterative refinement.
- AI-assisted documentation.
- Test generation and validation.
- Tool calling and integrations.
- Knowledge retrieval.
- Agentic workflows.
- MCP architecture and demonstrations where implemented.

Create an interactive example showing:

A visitor selects a development requirement, sees an example of a structured prompt, understands the expected output, and explores the human review and validation process.

Use real examples from this portfolio's development.

The visitor should be able to understand the difference between:

- Asking AI a simple question.
- Providing structured engineering context.
- Directing AI through a multi-step development task.
- Reviewing and validating the resulting implementation.

Make this section visually impressive and technically credible.

---

# 6. CREATIVE FREEDOM AND ENGINEERING INITIATIVE

I want you to bring genuine creativity and independent engineering initiative to this project.

Do not restrict yourself to implementing only the features I explicitly mentioned.

Actively identify opportunities to make the platform more useful, distinctive, interactive, and technically impressive.

Think like a product designer, software architect, and AI engineer.

When you identify a valuable feature:

1. Explain the user problem or opportunity.
2. Explain why it adds value.
3. Propose its implementation.
4. Evaluate its complexity and security implications.
5. Prioritize it.
6. Implement it when appropriate.
7. Document it.
8. Test it.
9. Commit and push it.

Potential creative additions include:

- Interactive system architecture explorer.
- Live API playground.
- AI-powered project discovery.
- Technical decision timeline.
- Interactive developer journey.
- Human-AI workflow visualizer.
- Prompt engineering laboratory.
- Project contribution explorer.
- Animated technology ecosystem.
- Interactive code review demonstrations.
- Knowledge graph connecting skills, projects, and technologies.
- NOVA-powered guided website tour.
- Technical challenge demonstrations.
- Engineering case study timelines.
- Dynamic project comparison.
- GitHub activity explorer.

These are suggestions, not a requirement to implement everything.

Choose features based on actual value and implementation quality.

Avoid unnecessary complexity and decorative features without a purpose.

---

# 7. QUALITY, ACCURACY AND ATTENTION TO DETAIL

I expect exceptional attention to detail.

For every feature, consider:

- Functional correctness.
- Technical accuracy.
- UI consistency.
- Responsive behavior.
- Accessibility.
- Performance.
- Security.
- Maintainability.
- Documentation.
- Real-world usefulness.

Do not settle for a design simply because it works.

Do not settle for code simply because it compiles.

Continuously review the product as a whole.

Look for:
- Inconsistent layouts.
- Missing interactions.
- Poor typography.
- Unnecessary repetition.
- Weak content.
- Inaccurate technical claims.
- Broken links.
- Unhandled errors.
- Mobile usability problems.
- Performance bottlenecks.

Improve them proactively.

The project should demonstrate both engineering capability and professional product thinking.

---

# 8. PROJECT EXECUTION AND COMMUNICATION

Maintain a clear distinction between:

- My instructions.
- Your engineering recommendations.
- Agreed architectural decisions.
- Implemented features.
- Tested features.
- Pending features.

Do not treat your own suggestions as approved user requirements when they involve material personal, financial, privacy, or external-service decisions.

You may make ordinary technical and design decisions independently.

Keep a record of important decisions in:

`docs/DECISIONS.md`

Maintain project status in:

`docs/PROGRESS.md`

At every meaningful milestone, provide a concise report explaining:

- What was completed.
- What was tested.
- What passed or failed.
- What was committed.
- Whether the push was successful.
- What comes next.
- Whether any action is required from me.

Do not repeatedly ask for permission for ordinary implementation tasks.

Continue working independently whenever possible.

---

# 9. IMMEDIATE ACTIONS

After reading these additional directives:

1. Inspect the `references/` directory.
2. Inventory and analyze every reference file.
3. Verify that the previous master instructions are preserved.
4. Create the prompt documentation directory.
5. Record the original master prompt and this additional directive in chronological order.
6. Update CLAUDE.md with all permanent requirements.
7. Create or update the root README.md structure.
8. Explicitly document my role in directing, reviewing, and validating the project.
9. Update the project roadmap.
10. Begin the next implementation task without restarting completed work.

Do not create duplicate documentation unnecessarily.

Do not commit original private reference materials.

Do not claim that all documentation or features are complete until they actually are.

---

# FINAL EXPECTATION

I want this project to become a serious demonstration of modern software engineering and effective human-AI collaboration.

The final product should communicate three things simultaneously:

1. Mohamed is a developer who understands how to build real software.
2. Mohamed knows how to direct, integrate, and critically evaluate AI tools in engineering workflows.
3. Mohamed can take ownership of a complex idea, organize its execution, follow its development, review its quality, and help deliver a complete product.

Be ambitious, creative, technically disciplined, and accurate.

Do not build an ordinary portfolio.

Build a distinctive engineering experience that represents my professional identity and the way I think, work, and create.
