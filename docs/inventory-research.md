# Inventory workflow research notes

## Customer catalogue failure path

The `/devices` server route awaits `getAvailableUnits()`. The loader handled Supabase response errors, but did not handle exceptions thrown while initializing the lazy Supabase client or during network/storage calls. That exception could escape the route and prevent its empty/error state from rendering. The image signing helper also ignored `createSignedUrls` errors and did not tolerate thrown storage errors. The code now catches these failures and returns the existing customer error state; the page also has an App Router loading state.

This is a confirmed failure path in the code, not a confirmed explanation of the live Vercel incident. This workspace has no configured Supabase URL/key and cannot inspect the remote schema or reproduce the production request.

## Exact model image references inspected

| Device | Reference inspected | Use decision |
|---|---|---|
| iPhone 15 Pro | [Apple Newsroom launch imagery](https://www.apple.com/newsroom/2023/09/apple-unveils-iphone-15-pro-and-iphone-15-pro-max/) and [Apple Tech Specs](https://support.apple.com/en-us/111829) | Exact generation is confirmed. Device colour is unknown, so no single colour image is preselected. |
| iPhone 15 | [Apple Newsroom launch imagery](https://www.apple.com/newsroom/2023/09/apple-debuts-iphone-15-and-iphone-15-plus/) and [Apple Tech Specs](https://support.apple.com/en-us/111831) | Exact generation is confirmed. Device colour is unknown, so no single colour image is preselected. |
| iPhone 16, 128GB, pink | [Apple Newsroom launch imagery](https://www.apple.com/newsroom/2024/09/apple-introduces-iphone-16-and-iphone-16-plus/) and [Apple Tech Specs](https://www.apple.com/iphone-16/specs/) | Apple confirms Pink is a finish for the 128GB model. Administrator still needs to confirm the unit is pink. |
| iPhone 17, 256GB | [Apple iPhone 17 overview](https://www.apple.com/iphone-17/) and [Apple Tech Specs](https://www.apple.com/iphone-17/specs/) | Model/capacity are consistent. Colour is unknown, so no single colour image is preselected. BH99 is retained separately as supplied. |
| iPhone 12 Pro, 128GB, IDM | [Apple Tech Specs](https://support.apple.com/en-us/111875) and [Apple product environmental report image](https://images.apple.com/mideast/environment/pdf/products/iphone/iPhone_12_Pro_PER_Oct2020.pdf) | Model reference only. Unit colour is unknown. A clean manufacturer rendering is not used as proof of this used unit's condition. |

Apple's pages were inspected for exact model, capacity, generation and colour availability. The pages do not establish a licence for Musthine to copy/rehost the imagery, and most supplied unit colours remain unconfirmed. No external image was downloaded or published. The editor retains source URL, source name and licence-note fields for administrator-approved photography, and the original unit photos remain available as the evidence source for used devices.

## Data and permission choices

- The existing `models`, `units`, `unit_media`, `unit_marks`, `unit_private`, `unit-media` bucket, and Supabase Auth remain the source of truth.
- Migration `20261230120000_inventory_editor.sql` adds structured arrays for attributes and issues, publication state, base/markup/fixed pricing, media source metadata, a database pricing trigger, and RLS policies.
- Existing Supabase Auth and the existing administrator RLS policies remain authoritative. The migration enables RLS and adds public read policies for published stock without dropping or replacing existing staff write policies, because the live staff schema is not available in this workspace.
- Five supplied records are inserted by stable inventory keys as drafts. The iPhone 15 Pro, iPhone 15, and iPhone 12 Pro conditions remain unconfirmed. No records publish without condition, price, and at least one photograph.
