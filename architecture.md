# Mustshine Gadgets — Architecture and Design

## Product architecture

This is a single Next.js App Router application using TypeScript and the existing Supabase JavaScript client. Supabase PostgreSQL, Auth, Storage, and row-level security remain the backend of record. Public customer reads are restricted to publishable fields; private staff writes and private inventory data stay behind authenticated Supabase policies. Customer mutations should move behind server validation before release, rather than exposing service-role credentials in the browser.

Primary routes:

- `/` — problem-first homepage and four customer choices.
- `/repairs` and `/repairs/[slug]` — published problem flows.
- `/check-before-you-pay` — used-iPhone check.
- `/devices` and `/devices/[id]` — available exact-unit catalog and detail.
- `/request` — gadget request form.
- `/admin` and `/admin/unit` — protected staff inventory and media workflow.

Data map:

- `models` describes a reusable device model.
- `units` is the exact sellable unit and controls availability.
- `unit_media` stores photo metadata; Supabase Storage stores the files.
- `unit_marks` stores normalized condition marks and close-up references.
- `problem_flows` stores technician-approved repair guidance.
- `requests` stores repair/gadget/bulk enquiries.
- `events` stores minimal conversion events.
- `staff` and `unit_private` are staff/private only.

## Design movement

**Trustworthy Lagos repair counter meets editorial field guide.** The interface should feel direct and useful on a phone: strong hierarchy, generous tap targets, short copy, compact cards, and an occasional electric-blue action that feels like a technician’s marker on a diagnostic sheet.

## Core principles

1. Problem first: begin with the customer’s situation, not a product grid.
2. Proof over hype: show exact units, real condition, dates, test results, and technician-approved repair guidance.
3. Weak-network friendly: keep pages lightweight, avoid decorative motion that delays content, and make every primary action obvious.
4. WhatsApp continuity: preserve the customer’s context through every handoff.

## Color philosophy

Use the supplied Mustshine navy as the trust anchor, a soft cool-light canvas for breathable reading, and an electric blue as the action color. Amber is reserved for cautions such as “ask for today’s price” or safety warnings. Red is only for destructive/admin warnings. The logo stays unmodified and is presented on navy or light neutral surfaces with enough clear space.

Suggested tokens:

- `--navy: #081a33`
- `--navy-soft: #102947`
- `--blue: #2f6df6`
- `--blue-soft: #dfeaff`
- `--canvas: #f4f7fb`
- `--ink: #10213a`
- `--muted: #607089`
- `--line: #d9e2ee`
- `--amber: #e7a83b`
- `--danger: #c83838`

## Layout paradigm

Use a vertical “decision trail”: an opening diagnostic prompt, staggered choice cards, evidence panels, and one persistent route back to WhatsApp. On wider screens, let content breathe into asymmetric two-column sections; on phones, collapse to one strong reading column. Avoid generic centered marketing grids as the main composition.

## Signature elements

- Diagnostic eyebrow labels with compact all-caps utility text.
- Navy evidence panels with electric-blue underlines or marker bars.
- Rounded cards with a visible “what happens next” line so the customer always knows the consequence of tapping.

## Interaction and animation

Interactions should be quick and grounded: press states, small arrow movement, progressive disclosure, and no autoplay video. Use reduced-motion fallbacks. Do not make essential information depend on animation.

## Typography

Use a modern system sans stack for speed and good rendering across Android/iOS. Headlines should be tight and confident; body copy should remain short with comfortable line height. Use weight and color instead of excessive uppercase. Utility labels may use uppercase at small sizes.

## Brand essence and voice

Positioning: **Mustshine Gadgets helps Lagos gadget owners know what to do next and know what they are paying for.** Personality: practical, reassuring, transparent.

Brand voice is plainspoken, warm, and locally natural without pretending to diagnose. Example lines:

- “What’s the problem? Start here.”
- “See the exact phone, the real marks, and what we tested.”

## Logo and project metadata

The supplied `public/mustshine-logo.png` is the source-of-truth brand mark. Keep its proportions intact and use a committed project-relative path in `app.config.ts` for project branding.

## Quality and operations

Before each feature commit: run focused type/build checks, verify relevant HTTP routes, inspect the changed UI in Preview when interaction/layout is involved, and push the completed commit to the user’s GitHub main branch without force-pushing. Keep migrations and UI changes traceable to the PRD.
