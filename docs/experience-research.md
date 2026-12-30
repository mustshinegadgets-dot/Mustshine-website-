# Musthine experience research

This record separates pages and assets inspected from resources that were reviewed as implementation references. The goal was to select a small, maintainable set that fits the existing Next.js/Supabase project and Musthine's verified customer journeys.

## Inspiration and ecommerce patterns

| Resource inspected | Purpose and finding | Alternatives considered | Decision |
|---|---|---|---|
| [Land-book architecture](https://land-book.com/design/website/architecture) | Reviewed architecture-led web compositions for large imagery, whitespace, restrained palettes and editorial hierarchy. | [SiteInspire architecture](https://www.siteinspire.com/websites/category/architectural-and-building-products), [Land-book ecommerce](https://land-book.com/design/website/ecommerce), [Awwwards Brain Food Vol. 2](https://www.awwwards.org/brain-food-vol2.pdf#page=10) | Use the spatial/editorial principles, not copied layouts. Keep real device stock and service routes prominent. The Awwwards PDF's shoppable-lookbook pattern was not adopted because current product photos/data are exact-unit listings, not a coordinated lifestyle collection. |
| [Apple refurbished iPhone listing](https://www.apple.com/us-edu/shop/product/ftm73ll/a/refurbished-iphone-15-256gb-blue-unlocked) | Reviewed a major retailer's refurbished product presentation as a benchmark for explicit model, configuration and price. | [Back Market trust overview](https://help.backmarket.com/en-us/articles/844979-can-i-trust-back-market), [Back Market condition guide](https://help.backmarket.com/en-gb/articles/844928-what-condition-will-my-device-be-in), [Swappa condition guide](https://swappa.com/about/conditions), [Swappa verification](https://swappa.com/about/verification) | Adopt clear, unit-specific details and condition information already available in Musthine's inventory. Do not import other retailers' warranties, verification marks or policies. |
| Apple support guidance: [Parts and Service History](https://support.apple.com/en-us/102658), [Activation Lock](https://support.apple.com/en-us/108794), [preowned iPhone buying](https://support.apple.com/en-us/104999), [battery health](https://support.apple.com/en-gb/106348) | Checked the factual basis for the used-iPhone self-check language. | Existing `/check-before-you-pay` checklist | Keep the checklist educational and state that the buyer must verify the actual phone; never imply Musthine inspected an unknown device. |

The external galleries were used to study design patterns, not as a source of Musthine assets. This project did not copy a reference page or use a third-party ecommerce listing as Musthine inventory.

## Hero image

| Candidate | Inspection and rights | Decision |
|---|---|---|
| [Franco Debartolo, “Modern living room with large window and city view”](https://unsplash.com/photos/modern-living-room-with-large-window-and-city-view-keYaaAL4aho) | Opened and inspected the photo; downloaded a 1600 × 2395 image (396 KB). It gives a residential, city-facing architectural mood without claiming to show Musthine's premises. [Unsplash License](https://unsplash.com/license) permits commercial use under its license. | Selected as the hero image at `public/architecture-city-view.jpg`. Crop is responsive. Alt text describes the scene and does not claim a location. |
| Pexels Miami skyline photo 9768488 | Inspected the downloaded 1800 × 1200 image (323 KB); the skyline/sky dominated and lacked residential context. [Pexels License](https://www.pexels.com/license/) was checked. | Rejected for weak fit to the residential architectural direction. |
| Pexels ornate living room photo 8082312 | Inspected the downloaded 1798 × 1200 derivative (302 KB); the room was ornate and read as a mansion rather than the intended contemporary environment. Pexels license page checked. | Rejected for visual mismatch. |

The selected photo is not represented as Miami, Lagos, a shop, or a Musthine-owned photograph.

## Components, motion, 3D and type

| Resource inspected | Evaluation | Alternatives | Decision |
|---|---|---|---|
| [shadcn/ui](https://ui.shadcn.com/docs), [Radix Primitives](https://www.radix-ui.com/primitives) | Reviewed component approaches; this repository has a compact existing CSS architecture and no Tailwind/Radix dependency. | Aceternity UI, Magic UI, Motion Primitives, Tailwind UI | No library installed. Native semantic elements and the existing styles avoid an architectural or bundle expansion for a small number of custom components. |
| [Motion reduced-motion docs](https://motion.dev/docs/react-use-reduced-motion), [Lenis](https://lenis.dev/), [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) | Reviewed animation options. The homepage needs simple hover/reveal behavior and no scroll hijacking. | View Transitions API and CSS transitions | Use CSS and native browser behavior already suited to the project; reduced-motion media query is included. No animation package added. |
| [Spline web export docs](https://docs.spline.design/exporting-your-scene/web/exporting-as-code), [Three.js fundamentals](https://threejs.org/manual/pages/fundamentals.html), [React Three Fiber](https://r3f.docs.pmnd.rs/getting-started/introduction) | Reviewed 3D options and their web integration requirements. There is no verified 3D product asset and real exact-unit inventory is more useful here. | Static art-directed photograph and native CSS | Defer 3D to protect mobile performance and avoid presenting a generic model as actual stock. |
| [DM Sans](https://fonts.adobe.com/fonts/dm-sans), [Fontshare license](https://www.fontshare.com/licenses/fs-1-1), IBM Plex Sans via Fontsource | Considered modern sans-serif webfont options and their licensing/network cost. | System font stack and native Georgia display serif | Keep the system stack; use the existing serif display treatment. No extra font fetch or font package. |
| [Lucide](https://lucide.dev/), [Phosphor](https://phosphoricons.com/) | Compared consistent icon systems and licensing/documentation. | Inline custom marks | Use a few small inline SVG marks already present in the page, with no icon dependency. |

## Local search intent

Reviewed search results for “used iPhone Ikeja Computer Village”, “phone repairs Ikeja Computer Village”, “laptop repair Ikeja Lagos Computer Village”, and “gadget stores Computer Village”. These queries returned local store/service pages and support the use of clear local wording in headings and metadata. No volume, rank, or conversion estimates were inferred from those result pages.

## Technical basis

The source of truth remains the existing Supabase catalog (`getAvailableUnits`). The home feature cards use live exact-unit records and show an empty/error state when no public stock is available. The design uses existing Next.js, React, and CSS capabilities; no UI, motion, 3D, font, or icon package was added. Next.js App Router metadata, sitemap, robots and image documentation shipped with the installed Next.js package were reviewed locally.

The request journey hands the visitor to WhatsApp and says so explicitly. The repository does not currently have a request form persistence table and RLS policy, so the new request screen does not claim to store a site submission.
