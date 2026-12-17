# Product Requirements Document: Forge Strength Club

- Repository: `w0034-forge-strength-club`
- Sector: Strength gym and coaching
- Concept: Industrial strength gym with a bookable weekly timetable, class library, membership toggle, and coaches
- Owner: gtkrshnaaa
- Status: Implemented (v1)
- Design direction: Premium strength-performance system with near-black steel, chalk bone, restrained ember accent, Barlow Condensed display, and Inter body text

## 1. Product Summary
Forge Strength Club is a design stock strength gym site. It presents a bookable weekly timetable with capped class spots, a filterable class library, monthly and annual membership pricing with a join form, and coach profiles.

## 2. Goals
- Let visitors browse the weekly timetable by day, reserve class spots, and see their booked week persist locally.
- Explain each class format with intensity, duration, schedule days, and coach.
- Show monthly and annual membership prices with a plan-aware join form and saved confirmation.
- Give the gym an industrial, typographic identity that feels nothing like a product catalogue.

## 3. Non-Goals
- No user accounts, payment processing, or backend service in v1.
- No third-party booking, CRM, or analytics integrations.

## 4. Target Audience
Adults new to strength training, returning lifters, and busy professionals looking for coached small-group sessions in a no-nonsense room.

## 5. Brand and Visual Direction
A photography-first performance gym identity with dark image plates, hairline rules, soft-radius cards, segmented day tabs, and understated 8px controls. Calm editorial spacing and refined typography replace the hazard-tape and cut-corner treatment. This repository ships a bespoke `src/styles/site.css` with no shared template stylesheet.

## 6. Routes and Information Architecture
| Route | Purpose |
| --- | --- |
| `index.html` | Home with hero, stats strip, programs, timetable teaser, membership teaser, coaches, and CTA |
| `pages/timetable.html` | Bookable weekly timetable with day tabs and My week panel |
| `pages/classes.html` | Class library with category filters and intensity meters |
| `pages/membership.html` | Monthly and annual membership pricing with join form |
| `pages/coaches.html` | Four coach profiles, floor rules, and contact details |

## 7. Key Interactions
- Weekly timetable with six day tabs, class slots, live spots left, booking and cancellation saved in localStorage.
- My week panel that lists booked sessions, removes bookings, and clears the week.
- Class library with category filter chips, intensity meters, and result count.
- Membership billing toggle switching monthly and annual prices across three plans.
- Join form with plan selection, validation, live plan summary, and saved confirmation reference.
- Six Three.js strength equipment renders used across hero, timetable, classes, and membership.

## 8. Technical Constraints
- Static HTML, bespoke CSS, and classic deferred JavaScript.
- Works from `file://` and from an unprivileged nginx container with dynamic 50% host resource caps.
- Pinned dependencies: `@axe-core/playwright` 4.14.1, `@playwright/test` 1.65.2, `three` 0.187.0.
- Local state is stored in localStorage with a site-specific key prefix.

## 9. Accessibility and Performance
- Semantic landmarks, skip link, visible focus rings, keyboard-operable controls, live status regions, and zero automated axe violations.
- Bespoke Three.js scene renders are screenshotted through headless Chromium and optimized to 720px PNG assets.

## 10. Implementation Status
All routes, interaction models, Three.js visuals, automated tests, and sealed verification evidence are implemented in v1. Verification package: `tests/verifications/tasks/task-002-forge-strength-club/VERIFICATION.md`.
