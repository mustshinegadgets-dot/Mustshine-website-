# Premium homepage and phone-check research

## References inspected

| Reference | What was reviewed | Decision for Musthine |
|---|---|---|
| [Apple iPhone lineup](https://www.apple.com/iphone/) | Product families are easy to scan and each gets its own concise, visual introduction. | Use a small device-category selector with one focused product render at a time. Keep Musthine copy and services original. |
| [Samsung Galaxy S26 Ultra](https://www.samsung.com/us/smartphones/galaxy-s26-ultra/) | Feature storytelling is tied to a specific part or use of the product, with close product views and clear sections. | Make the featured device change by category and make the inspection model highlight the part being explained. Do not reuse Samsung graphics or claims. |
| [Nokia's 2000 Nokia 3310 launch release](https://www.globenewswire.com/js/news-release/2000/09/01/1845525/0/en/Nokia-introduces-mobile-chat-with-the-Nokia-3310.html) | Early phone communication was organized around a compact handset, a readable display, physical controls and direct messaging. | Translate that legible, purposeful interface language into fine grid lines, precise labels and pixel-like structure. No Snake graphics or retro game styling. |
| [MDN CSS 3D transforms](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Transforms) and [transform-style](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transform-style) | CSS supports perspective and three-dimensional transforms without a canvas renderer. | Use lightweight CSS perspective and original SVG device geometry; keep a readable SVG fallback and avoid adding WebGL to the first viewport. |
| [MDN transform accessibility note](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transform) | Transform motion should account for users who prefer reduced motion. | Disable auto-advance and remove tilt/rotation movement under `prefers-reduced-motion`; provide direct buttons for category and device views. |

## Implementation choices

- No UI, icon, animation or 3D dependencies were added. The project already uses Next.js 16.5.3 and React 19; the device views are original inline SVGs with CSS perspective.
- The hero starts on a generic smartphone form. It does not state a brand or specs. Category switching covers smartphones, laptops, tablets, smartwatches and audio.
- The service composition maps to the existing four paths: live devices, repair guidance, used-phone checks, and gadget requests. Live inventory imagery is used only when the Supabase catalog returns a real image; fallback illustrations are explicitly illustrative.
- The inspection guide has seven steps and iPhone/Android directions. Its visual highlight changes with the step, users can choose front/back/side/bottom views, and the outcome is recorded as buyer notes rather than a certification.
- No external images were added for service scenes. There are no verified Musthine staff, workshop or shop photos in the repository, so the design does not imply that generic stock images show the business.
