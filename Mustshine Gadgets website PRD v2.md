# Mustshine Gadgets website PRD v2

Quayyum Ariyo · 28 December 2026 · Proposed release 1

## The product

A website where anyone with a gadget problem can find a way forward, then continue on WhatsApp with Mustshine already knowing what they need.

It is not another listing site. The homepage opens with one question: **What’s the problem?**

**Promise:** know what you’re paying for, and what to do when your gadget acts up.

## The problems we solve

- A device is misbehaving and the owner doesn’t know if it needs repair.
- A buyer is about to pay for a used phone and can’t tell if it’s good.
- A buyer can’t see the true condition of a device before travelling to Computer Village.
- A customer wants a gadget that isn’t listed.

The seven problems customers bring most: battery, screen, back glass, Face ID, phone switching off, camera and speaker.

## Who it’s for

Everyday buyers and gadget owners in Lagos, most of them on a phone, often on a weak network. China bulk buying and resellers are not part of release 1.

## Homepage

Four choices:

1. My device is misbehaving
2. Check before I pay
3. See devices we have
4. Request a gadget

Swap and sell enquiries go straight to WhatsApp for now.

## Feature 1: Problem flows

One flow for each of the seven problems. Each takes two or three taps and ends with likely causes, safe things to try, and when to bring the device in.

Rules:

- Every flow asks whether the device has touched water or fallen. If yes, skip the home tips and contact Mustshine.
- A swollen battery means stop charging and bring it in.
- Say “likely causes”, never a confirmed diagnosis.
- A Mustshine technician approves every answer before it goes live.
- Show a starting price and repair time only when confirmed. Otherwise show “Get a quote”.

## Feature 2: Check before you pay

A step-by-step check for a used iPhone that the buyer runs on the spot: Face ID, battery health, parts and service history, Apple Account signed out, and a test call. It ends with “go ahead”, “ask more questions” or “walk away”. It works for a phone from any seller.

## Feature 3: See it before you buy

Each page shows one exact unit, not just a model.

- Real photos of that unit, front, back and sides, with swipe and zoom.
- Marks for scratches and dents, each with a description and a close-up photo.
- A device information panel in Mustshine’s own design: battery health, parts history, storage, condition and test results. Laptops show processor, memory, storage, screen, battery and keyboard.
- The date the unit was checked, labelled “Recorded by Mustshine”.
- “Ask about this one” opens WhatsApp with the unit reference filled in.

**3D view:** after photos, marks and device information work, add an interactive 3D view for the three models sold most. A 3D model is made once per device model. It shows where a mark is, while the real photo shows what it looks like. It loads only when the visitor taps to see it.

## Feature 4: Gadget request

The visitor gives the product, model, budget and an optional link. The request is saved and continues on WhatsApp. The wording is “request it and we’ll check”, with no promise that it can be sourced.

## Admin

A private area, usable on a phone, to:

1. Add a unit: model, price or “ask for today’s price”, condition and status.
2. Upload photos.
3. Tap a photo to mark a scratch or dent.
4. Enter device information.
5. Publish, mark as sold or archive.
6. Edit problem-flow answers and view requests.

Staff never create 3D files or write code.

## Not in release 1

Online payment, customer accounts, AI chatbot, comparisons, budget recommendations, automated trade-in valuation, repair tracking, external product APIs, bulk orders and marketplace sellers.

## How it’s built

| Part | Choice |
| --- | --- |
| Website and admin | Next.js, TypeScript, Tailwind, one app |
| Database, login, files | Supabase (PostgreSQL, Auth, Storage) |
| 3D, after photos work | React Three Fiber |
| Hosting | A plan that allows commercial use |

**Main tables:** models, units, unit\_media, unit\_marks, problem\_flows, requests, events.

**Caching:** public pages are cached and refreshed on publish or edit. A unit marked sold updates at once. Images are compressed and served through a CDN.

**Scaling:** the working assumption is 100,000 visitors a month. Add indexes and connection pooling first. Move media to cheaper storage if the bill grows. Add Redis only when repeated queries cause a measured problem.

## Security and privacy

- Admin access for named staff only, with row-level security on private data.
- Input checked on the server, and no secret keys in the browser.
- Collect only what a request needs, with a clear privacy notice in line with the Nigeria Data Protection Act 2023.
- Never show IMEI, serial numbers or a previous owner’s details.

## Success in the pilot

Proposed targets, to review after four weeks of testing:

| Measure | Target |
| --- | --- |
| Real units listed | 5 to start, then 10 to 15 |
| Customers invited to test | 20 |
| WhatsApp enquiries from the site | 10 |
| Repair enquiries from problem flows | 5 |
| Stale or wrong listings | 0 |

## Build order

1. Wireframes: homepage, one problem flow, unit page, admin upload.
2. Database schema.
3. Admin, then five real units.
4. Unit pages and WhatsApp handover.
5. Problem flows and check before you pay.
6. Pilot with customers.
7. 3D view.

## Still to decide

- Who updates stock and prices each day?
- Are prices shown, or “ask for today’s price”?
- What are the warranty, return and delivery terms?
- Which three models get 3D first?
- What are the starting price and repair time for the seven problems?

## Contact used on the site

WhatsApp 08066025051 · mustshinegadgets@gmail.com · No 7 Otigba Street, Computer Village, Ikeja, Lagos
