# Premium homepage and phone-check research

## References inspected

| Reference | What was reviewed | Decision for Musthine |
|---|---|---|
| [Apple iPhone lineup](https://www.apple.com/iphone/) | Product families are easy to scan and each gets its own concise, visual introduction. | Use a small device-category selector with one focused product render at a time. Keep Musthine copy and services original. |
| [Samsung Galaxy S26 Ultra](https://www.samsung.com/us/smartphones/galaxy-s26-ultra/) | Feature storytelling is tied to a specific part or use of the product, with close product views and clear sections. | Make the featured device change by category and make the inspection model highlight the part being explained. Do not reuse Samsung graphics or claims. |
| [Nokia's 2000 Nokia 3310 launch release](https://www.globenewswire.com/js/news-release/2000/09/01/1845525/0/en/Nokia-introduces-mobile-chat-with-the-Nokia-3310.html) | Early phone communication was organized around a compact handset, a readable display, physical controls and direct messaging. | Translate that legible, purposeful interface language into fine grid lines, precise labels and pixel-like structure. No Snake graphics or retro game styling. |
| [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer) and [MeshPhysicalMaterial](https://threejs.org/docs/pages/MeshPhysicalMaterial) | Three.js provides WebGL rendering and physically based materials for an original model. | Use a generic smartphone mesh, procedural studio reflections, true depth and a readable SVG fallback; avoid third-party GLB branding and licensing uncertainty. |
| [Three.js npm package](https://www.npmjs.com/package/three) | The project needed a supported renderer that works with its existing Next.js and React architecture. The package is MIT licensed. | Add only `three`; load it after the canvas nears the viewport, cap renderer pixel ratio, render on interaction, and use no GLB or external textures. |
| [MDN transform accessibility note](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transform) | Transform motion should account for users who prefer reduced motion. | Disable auto-advance and remove tilt/rotation movement under `prefers-reduced-motion`; provide direct buttons for category and device views. |

## Implementation choices

- Add the Three.js runtime for an original, procedural smartphone: rounded extruded frame and glass, independent screen and back surfaces, raised multi-layer camera lenses, physical side buttons, charging port and speaker openings. A small generated equirectangular studio map and directional lights give the materials reflections without external textures.
- Do not acquire a model from an asset marketplace. Marketplace GLBs add an asset licence, brand/IP checks, download bytes and unknown topology/material quality. The original mesh is brand-neutral, has no external dependencies beyond MIT-licensed Three.js, and avoids a model or texture download. The CSS/inline-SVG version remains the local no-WebGL fallback.
- Load the renderer dynamically only after the model approaches the viewport. Keep the initial 3D canvas dimensions stable, cap device pixel ratio at 1.5, use low-power rendering, and schedule frames only while rotating or settling to a selected inspection view.
- The hero starts on a generic smartphone form. It does not state a brand or specs. Category switching covers smartphones, laptops, tablets, smartwatches and audio.
- The service composition maps to the existing four paths: devices, repair guidance, used-phone checks, and gadget requests. Those paths remain live after removing the three requested homepage sections.
- The inspection guide has seven steps and iPhone/Android directions. Its visual highlight changes with the step, users can choose front/back/side/bottom views, and the outcome is recorded as buyer notes rather than a certification.
- Reuse the repository's original `/public/mustshine-logo.png` (656 × 176) in the header and footer with preserved aspect ratio and the requested alt text. The obsolete generated SVG mark is no longer used.
- No external images were added for service scenes. There are no verified Musthine staff, workshop or shop photos in the repository, so the design does not imply that generic stock images show the business.
