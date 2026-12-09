<!-- Verbatim original of P010 (2026-12-09). Nothing is redacted or changed. -->

# MOHAMED.AI — Complete Creative UI/UX Redesign, Mobile Navigation Fix & MIRA Character Experience

You are now responsible for the next major design and frontend engineering phase of my portfolio.

**This is not a minor styling task. I want a significant transformation of the website's visual identity and user experience.**

The current website is functional, and its backend, database, MIRA intelligence, admin dashboard, and deployment infrastructure have already been implemented.

Do not rebuild the application from scratch. Preserve the existing architecture and working functionality while redesigning and improving the experience.

Live website:
https://mohamed-ai.pages.dev

MIRA animation reference:
https://dribbble.com/shots/27425138-AI-Bot-Smiling-Lottie-Animation

Study the reference carefully. Use it as inspiration for the personality, expressiveness, and animation quality of MIRA. Do not copy its artwork or reproduce someone else's design. Create an original visual identity for MIRA.

---

# PHASE 1 — FIX THE MOBILE NAVIGATION BUG FIRST

There is a confirmed issue:

The side navigation/menu does not display correctly when the website is opened on a phone or at mobile viewport sizes. The rest of the website works reasonably well.

Investigate the actual root cause instead of applying a superficial CSS workaround.

Inspect:
- Sidebar and navigation components.
- Responsive breakpoints.
- Mobile menu state and event handlers.
- CSS positioning, transforms, overflow and stacking contexts.
- Z-index conflicts.
- Body scroll locking.
- RTL behavior.
- Interactions between the navigation, MIRA widget and other floating elements.

Implement a proper responsive navigation experience.

Requirements:
- Desktop: preserve an elegant, accessible navigation experience.
- Mobile: provide a reliable, polished navigation drawer or menu appropriate to the existing design.
- The menu must open and close reliably.
- Add a proper backdrop where appropriate.
- Close on navigation selection.
- Close with Escape.
- Prevent unwanted background scrolling while the drawer is open.
- Maintain correct focus behavior and keyboard accessibility.
- Work correctly in English LTR and Arabic RTL.
- Never allow the menu to render behind the page or become clipped.
- Ensure it does not overlap MIRA or other important controls.

Test at multiple viewport widths, including:
- 320px
- 360px
- 375px
- 390px
- 414px
- 430px
- 768px
- 1024px
- 1440px

Test actual navigation interactions, not just screenshots.

This bug must be fully resolved before considering the redesign complete.

---

# PHASE 2 — ESTABLISH A NEW PREMIUM VISUAL IDENTITY

I want the website to feel like a carefully art-directed creative developer portfolio, not a generic developer template.

The desired visual direction:

- Creative.
- Minimal but visually rich.
- Calm and sophisticated.
- Modern.
- Premium.
- Interactive.
- Distinctive.
- Technically impressive without looking exaggerated.
- Beautiful without becoming visually noisy.

Do not simply change the colors and fonts. Rethink the visual composition, spacing, section layouts, visual hierarchy, interactions and transitions.

## Brand identity

The logo and brand name must become:

**Mohamed Abdrabou.ai**

Use this exact brand identity consistently across:
- Header.
- Navigation.
- Footer.
- Browser title and metadata where appropriate.
- Loading experience, if one exists.
- Relevant branded interface elements.

Create a refined wordmark treatment. The `.ai` portion may receive a subtle distinctive accent.

Avoid oversized logos or unnecessary decoration.

## Color system

Develop a cohesive, sophisticated color palette.

Explore a combination of:
- Deep charcoal or near-black.
- Warm off-white or soft neutral surfaces.
- Muted blue, electric blue, or a restrained violet accent.
- Subtle gradients used selectively.
- Carefully controlled borders and surface contrasts.

You have creative freedom to choose the final palette, but it must feel intentional and consistent.

Do not use excessive neon, saturated gradients everywhere, random colors, or generic AI-style purple backgrounds.

Maintain excellent contrast and readability.

Support both existing light and dark themes.

## Typography

The current homepage has text that feels too large and introductory.

I do NOT want another oversized hero headline taking over the entire screen.

Instead:
- Use a refined typographic hierarchy.
- Make the text more compact and intentional.
- Use elegant line lengths and spacing.
- Keep section headings visually distinctive but controlled.
- Avoid oversized paragraphs.
- Make the content easy to scan.
- Ensure Arabic typography is equally polished.

The visitor should immediately understand who I am and what I build, without being forced through a long dramatic introduction.

---

# PHASE 3 — REDESIGN THE HOMEPAGE

The homepage should be the strongest part of the experience.

I want creativity through composition, interaction, movement, and visual storytelling — not through huge text.

## Hero section

Completely rethink the current hero.

Requirements:
- Reduce my portrait size significantly.
- Use the actual existing profile photo, not a generated replacement.
- Integrate the photo naturally into the layout.
- Avoid a giant portrait or a conventional centered profile-card layout.
- Use a sophisticated composition with intentional negative space.
- Keep the main introduction concise.
- Communicate my identity as a Full Stack Developer.
- Highlight my actual technologies and engineering focus.
- Provide clear links to projects, GitHub, LinkedIn and contact.
- Make the first viewport visually interesting without overwhelming visitors.

I want the hero to feel designed, not like a standard resume introduction.

Consider creative layout techniques such as:
- Asymmetric composition.
- Subtle layered elements.
- Refined floating technical details.
- Small interactive visual elements.
- Animated status indicators.
- A distinctive visual signature.
- Carefully composed project previews.

Use these as inspiration, not as a checklist to add everything.

## Homepage storytelling

Make the user experience feel like a journey.

Each section should reveal something meaningful about my work.

Consider:
- A creative introduction.
- Selected work presented as visual case studies.
- Technical capabilities presented in an engaging way.
- A concise professional journey.
- A distinctive MIRA interaction.
- A refined contact section.

Avoid unnecessary repetition.

Do not invent achievements, statistics, client names, project results, or technical contributions.

Preserve the factual content and existing verified project information.

---

# PHASE 4 — TURN MIRA INTO A REAL ANIMATED CHARACTER

This is one of the most important requirements.

Currently MIRA behaves primarily like a button/widget.

I want MIRA to feel like a small intelligent animated companion living inside the website.

MIRA stands for:

Mohamed's Intelligent Responsive Assistant.

Create an original character design inspired by the expressive, friendly animated bot reference.

## Character design

Design MIRA as a small, polished, recognizable animated bot.

It should have:
- A consistent silhouette.
- Expressive eyes.
- A friendly personality.
- Subtle facial expressions.
- Smooth movement.
- A recognizable visual identity.
- A polished appearance that matches the website's design language.

It should look like a real designed character, not an emoji, generic robot icon, or floating circular button.

The character should be visually appealing even when it is not speaking.

## Animation behavior

MIRA should have several animation states.

Examples:

1. Idle:
   - Gentle floating movement.
   - Occasional blinking.
   - Subtle breathing or body movement.
   - Small natural expressions.

2. Greeting:
   - A friendly wave or welcoming gesture.
   - A brief expressive reaction when the visitor first arrives.

3. Following scroll:
   - MIRA should accompany the visitor as they scroll through the website.
   - It should maintain a comfortable position near the viewport edge.
   - Movement should feel smooth and natural.
   - Avoid jumping, jittering or excessive movement.
   - Do not let MIRA obscure important text or interactive controls.

4. Exploring:
   - Subtle reactions when the visitor enters important sections.
   - Contextual expressions depending on the current page or project.
   - Small reactions when hovering over relevant elements where appropriate.

5. Thinking:
   - A distinct, subtle thinking animation while waiting for an answer.

6. Speaking:
   - Appropriate visual feedback while MIRA is responding.
   - Keep the character expressive without requiring unrealistic lip-sync.

7. Success:
   - A friendly reaction when an interaction succeeds.

8. Sleeping or minimizing:
   - A subtle resting state when the visitor minimizes MIRA.

## MIRA interaction

The character must remain functional.

- Clicking the character opens the existing MIRA assistant interface.
- Existing backend integration and conversation behavior must remain intact.
- Preserve English and Arabic support.
- Preserve contextual knowledge and existing safety behavior.
- Do not replace the existing assistant with a decorative fake chatbot.
- The character should be able to coexist with the existing assistant panel.

The character is the visual personality of the existing MIRA system, not a replacement for its intelligence.

## Implementation guidance

Inspect the existing animation and frontend dependencies first.

Choose the best implementation:
- Lottie, if an appropriate original animation can be created or implemented.
- CSS/SVG animation for lightweight expressive states.
- Framer Motion or the project's existing animation library, if already available and suitable.

Do not introduce unnecessary large dependencies.

If you can create an original animated SVG/CSS character with excellent quality, do so.

If an animation asset is needed, create or integrate an original asset. Do not use the Dribbble creator's artwork without permission.

Optimize performance and prevent animation from affecting page scrolling.

Support `prefers-reduced-motion`:
- Disable or simplify nonessential movement.
- Keep MIRA usable and accessible.
- Never force continuous distracting animation on users who prefer reduced motion.

On mobile:
- Scale MIRA appropriately.
- Avoid blocking navigation, content, or buttons.
- Make touch interactions reliable.
- Ensure the assistant panel fits the viewport.

---

# PHASE 5 — ADD BEAUTIFUL SCROLL-BASED INTERACTIONS

I want the website to feel alive when scrolling.

Elements should appear naturally as the visitor explores the page.

Implement a coherent motion system.

Possible effects:
- Smooth fade and reveal.
- Subtle upward movement.
- Staggered appearance of cards.
- Refined text transitions.
- Image reveal or masking effects.
- Gentle parallax where it genuinely improves the composition.
- Animated section indicators.
- Interactive project cards.
- Subtle background movement.
- Elegant transitions between visual states.

The goal is to make visitors discover the website gradually.

Important:
- Do not animate every single element.
- Avoid excessive motion.
- Avoid scroll hijacking.
- Avoid animations that delay access to content.
- Avoid layout shifts.
- Keep animations smooth on mid-range phones.
- Respect reduced-motion preferences.
- Avoid continuous heavy JavaScript scroll listeners.
- Prefer efficient IntersectionObserver-based reveals and transform/opacity animations.

Animations should enhance the content, not compete with it.

---

# PHASE 6 — REDESIGN THE ENTIRE SITE CONSISTENTLY

Do not redesign only the homepage and leave everything else visually inconsistent.

Review and improve:
- Homepage.
- Projects listing.
- Individual project case studies.
- About and professional journey.
- Skills and technology sections.
- Contact section.
- Navigation.
- Footer.
- MIRA assistant panel.
- Any shared UI components.

The admin dashboard should retain its functional and security behavior. Do not redesign it unnecessarily or break its workflows.

Every page should feel like part of the same visual system.

## Project presentation

Make project cards and case studies more visually engaging.

Use:
- Carefully composed layouts.
- Real existing project screenshots only.
- Refined image treatments.
- Interactive hover states.
- Subtle transitions.
- Clear technical storytelling.
- Strong information hierarchy.

Do not fabricate screenshots or client material.

Preserve the distinction between my individual contributions and team contributions.

---

# PHASE 7 — RESPONSIVE DESIGN AND ACCESSIBILITY

The redesign must work exceptionally well on:
- Small phones.
- Large phones.
- Tablets.
- Laptops.
- Large desktop displays.

Mobile should not be a reduced desktop design.

Design mobile intentionally.

Verify:
- Navigation.
- MIRA character positioning.
- Assistant panel.
- Image sizes.
- Typography.
- Section spacing.
- Horizontal overflow.
- Touch targets.
- Arabic RTL.
- Light and dark themes.
- Keyboard navigation.
- Focus visibility.
- Screen-reader labels.

No horizontal overflow or broken responsive sections.

---

# PHASE 8 — PERFORMANCE AND ENGINEERING QUALITY

Preserve the existing application architecture.

Before modifying code:
1. Inspect the repository and current branch.
2. Inspect the existing component structure and design tokens.
3. Inspect existing navigation and MIRA implementations.
4. Inspect existing animation dependencies.
5. Identify the actual root cause of the mobile menu bug.
6. Plan the redesign around reusable components and shared design tokens.

Implementation requirements:
- Reuse existing components where appropriate.
- Avoid duplicate design systems.
- Avoid unnecessary dependencies.
- Keep animations performant.
- Avoid hydration errors.
- Avoid unnecessary rerenders.
- Avoid memory leaks and event-listener leaks.
- Keep the existing backend and API contracts unchanged unless absolutely necessary.
- Do not expose secrets.
- Do not remove existing working features.

---

# PHASE 9 — VISUAL QA, TESTING AND DEPLOYMENT

Do not consider this task finished just because the development server starts.

Test the redesigned site using the actual browser and available Playwright tooling.

Verify:
- Mobile navigation opens and closes.
- Every navigation item works.
- MIRA appears and animates correctly.
- MIRA follows the visitor naturally during scrolling.
- MIRA opens the real assistant.
- Assistant conversations still work.
- Scroll animations trigger correctly.
- No content becomes hidden.
- No layout shifts or horizontal overflow.
- Light and dark themes work.
- Arabic RTL works.
- Desktop and mobile both look polished.
- Existing project links and contact actions work.

Run:
- Backend tests if backend code changes.
- Frontend tests.
- Lint.
- Type checking.
- Production build.
- Relevant Playwright journeys.
- Responsive viewport checks.

Capture and inspect screenshots of the homepage and important pages at desktop and mobile sizes.

Fix issues discovered during testing.

## Deployment

Once everything passes:
- Commit the changes with a clear descriptive commit message.
- Preserve the existing Git history.
- Update `PROGRESS.md`, `DECISIONS.md`, and relevant documentation.
- Follow the existing free deployment workflow documented in `DEPLOYMENT.md`.
- Deploy both frontend and backend only if changes require it.
- Verify the live production website after deployment.

Do not activate paid services or add payment information.

---

# CREATIVE DIRECTION — FINAL EXPECTATION

I want you to approach this like a senior creative frontend engineer working with a high-end digital design studio.

Do not give me a generic template.

Do not simply add gradients, rounded cards, shadows and animations everywhere.

Think about:
- Visual rhythm.
- Composition.
- Negative space.
- Typography.
- Contrast.
- Movement.
- Interaction.
- Character design.
- Emotional response.
- Consistency.

The website should feel distinctive and memorable within the first few seconds.

I want visitors to explore because the experience is enjoyable, not because they are forced to scroll through a long introduction.

MIRA should become a recognizable character and part of the website's identity.

The navigation bug must be fixed.

The final result must be a genuinely polished, creative, professional portfolio that works beautifully on both desktop and mobile.

**Do not stop after producing a design proposal. Implement the redesign, test it, fix issues, and deploy it.**

Work autonomously. Ask me only if a genuinely unavoidable human action is required.

At the end, provide:
1. What changed visually.
2. How the mobile navigation bug was fixed.
3. How MIRA's character and animations work.
4. Which scroll animations were implemented.
5. Desktop/mobile/RTL test results.
6. Performance and accessibility checks.
7. Commit and deployment status.
8. Any remaining limitations.

Start by inspecting the actual current website and repository, then execute the complete redesign.
