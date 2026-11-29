# Attributions

## Yoolk Gremlins Flat Icon & Avatar Stripe Icon Pack

This project uses icons from the **Yoolk Gremlins Flat Icon & Avatar Stripe** icon pack by **YOOLK**.

- **Source:** https://yoolk.ninja/icons/gremlins-flat-icon-and-avatar-stripe/
- **Creator:** YOOLK (yoolk.ninja)
- **Copyright:** © 2003–2026 YOOLK
- **License:** Fan art — contact YOOLK for removal requests
- **Characters included:** Stripe, Gizmo, Mohawk, Electric Gremlin, Daffy

### Download URLs (archived for reference)

- Stripe: https://yoolk.ninja/wp-content/uploads/2020/05/Gremlins-Stripe.zip
- Gizmo: https://yoolk.ninja/wp-content/uploads/2020/05/Gremlins-Gizmo.zip
- Mohawk: https://yoolk.ninja/wp-content/uploads/2020/05/Gremlins-Mohawk.zip
- Electric Gremlin: https://yoolk.ninja/wp-content/uploads/2020/05/Gremlins-Electric-Gremlin.zip
- Daffy: https://yoolk.ninja/wp-content/uploads/2025/12/Gremlins-Daffy.zip

### Usage in this project

- **Gizmo** (vector SVG) — used in the footer of the bookmarklet UI (`bookmarklet/icons/web/gizmo.svg`)
- **Mohawk** (vector SVG) — available at `bookmarklet/icons/web/mohawk.svg` for future use
- Stripe, Electric Gremlin, and Daffy icons in the pack contain embedded raster data (base64 PNG) and are not used directly in the web UI

### Note

The Stripe, Electric Gremlin, and Daffy icons from this pack embed base64-encoded PNG images rather than pure vector paths, making them unsuitable for scalable web use. Only the Gizmo and Mohawk icons are pure vector SVGs appropriate for the bookmarklet UI.

---

## Stripe Gremlins artwork by rendercentral

- **Source:** https://www.deviantart.com/rendercentral/art/Stripe-(Gremlins)-998618536
- **Artist:** rendercentral (DeviantArt)
- **File:** `bookmarklet/icons/Stripe/stripe_gremlins__by_rendercentral_dgijuzs-pre.png` (1.35 MB, 1095×730px PNG, retained as source)
- **Optimized file:** `bookmarklet/icons/Stripe/stripe_gremlins_rendercentral.webp` (800×533, ~76 KB WebP)
- **License status:** Written permission obtained from rendercentral for use as a background image in the distributed bookmarklet. DeviantArt "free to download" alone is not a redistribution license; explicit written permission was obtained from the artist.
- **Underlying IP:** Stripe character owned by Warner Bros./Amblin Entertainment — derivative work; artist permission covers their derivative work only, does not imply Warner Bros. endorsement.
- **Usage decision:** Used as a subtle decorative background on `.bookmarklet-container` via CSS `::before` pseudo-element (`background-size: cover`, `opacity: 0.6`, `z-index: -1`, `pointer-events: none`). The background is static, so it is not altered under `prefers-reduced-motion: reduce`. Original PNG retained alongside the optimized WebP.

---

## Gremlins.js (original library)

- **Original library:** https://github.com/marmelab/gremlins.js
- **License:** MIT
- **Note:** This project is `futterman.js`, an independent fork of marmelab/gremlins.js. It retains the original MIT license and attribution to the original authors. This project is independently maintained and is not affiliated with or endorsed by marmelab.
