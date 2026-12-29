# Mustshine Gadgets — Product Requirements

Source of truth: `Mustshine Gadgets website PRD v2.md` (28 December 2026), reconciled with the confirmed project blueprint.

## Product promise

Mustshine Gadgets helps everyday gadget owners and buyers in Lagos find a way forward when a device acts up, understand what they are paying for, and continue on WhatsApp with the right context already attached.

## Release 1 audience and constraints

- Primary audience: everyday buyers and gadget owners in Lagos, usually on a phone and sometimes on a weak network.
- China bulk buying, resellers, online payment, customer accounts, AI chatbots, comparisons, budget recommendations, automated trade-in valuation, repair tracking, external product APIs, bulk orders, and marketplace sellers are out of scope.
- Privacy: never expose IMEI, serial numbers, previous-owner details, private cost data, or staff-only records.
- Admin access is private and restricted to named staff through Supabase Auth and row-level security.
- Customer request forms collect only the information needed to respond and include a clear privacy notice aligned with the Nigeria Data Protection Act 2023.

## Customer experience

### Homepage

The homepage opens with the question **“What’s the problem?”** and presents four choices:

1. My device is misbehaving
2. Check before I pay
3. See devices we have
4. Request a gadget

Swap and sell enquiries route to WhatsApp for release 1. The homepage includes Mustshine positioning, repair and device-sales CTAs, trust messaging, and mobile-first navigation.

### Problem flows

Seven problem flows are backed by `problem_flows`: battery, screen, back glass, Face ID, phone switching off, camera, and speaker.

Each flow takes two or three taps and ends with likely causes, safe things to try, and when to bring the device in. Every flow asks whether the device touched water or fell. If yes, skip home tips and contact Mustshine. A swollen battery always means stop charging and bring it in. Wording must say “likely causes”, never a confirmed diagnosis. Only technician-approved published answers go live. Show a confirmed starting price and repair time; otherwise show “Get a quote”.

### Check before I pay

Provide a step-by-step used-iPhone check for Face ID, battery health, parts and service history, Apple Account signed out, and a test call. End with “go ahead”, “ask more questions”, or “walk away”. The check works for a phone from any seller.

### Device catalog and detail

The public catalog reads available units from Supabase. Each listing represents one exact unit and shows brand, model, category, condition, price in naira or “Ask for today’s price”, storage, colour, battery health, and availability.

A unit detail page shows real photos (front, back, sides, close-ups), swipe/zoom affordances, condition marks with descriptions and close-up references, battery health, parts history, storage, condition, test results, and the checked date labelled “Recorded by Mustshine”. “Ask about this one” opens WhatsApp with the unit reference filled in. Never show private inventory fields.

The interactive 3D view is deferred until photos, marks, and device information work. It will load only after a visitor taps to see it and will initially target the three most-sold models.

### Gadget request

The visitor can request a product/model, budget, and optional link. The request is stored in `requests` and continues to WhatsApp. Copy must say “request it and we’ll check” and must not promise availability.

### WhatsApp and events

WhatsApp is the primary handoff. Track `whatsapp_click`, `flow_completed`, and `empty_search` in `events` without storing unnecessary personal data.

## Admin

The private mobile-friendly staff area supports:

1. Add a unit with model, price or “ask for today’s price”, condition, and status.
2. Upload and manage photos.
3. Tap a photo to mark scratches, dents, cracks, wear, or other issues with severity, notes, and close-ups.
4. Enter device information and test results.
5. Publish, mark sold, or archive.
6. Edit problem-flow answers and view customer requests.

Staff never create 3D files or write code.

## Data and technical requirements

- Existing Supabase tables remain the source of truth: `models`, `units`, `unit_media`, `unit_marks`, `problem_flows`, `requests`, and `events`; related `staff` and `unit_private` records stay private.
- Use server-side validation for customer writes; no service-role key in the browser.
- Public pages should be cache-friendly and refresh when publish/edit changes require it. A sold unit must stop appearing as available immediately.
- Add useful indexes and use paginated reads for scale; do not add Redis before measured need.
- Use compressed images and CDN-backed storage paths.
- Pilot targets: 5 real units first, 10–15 next; 20 invited testers; 10 WhatsApp enquiries; 5 repair enquiries; 0 stale or wrong listings.

## Delivery order

1. Homepage/shared shell.
2. Database schema and safe data access.
3. Admin and initial real units.
4. Unit pages and WhatsApp handoff.
5. Problem flows and check-before-you-pay.
6. Pilot.
7. Deferred 3D view.
