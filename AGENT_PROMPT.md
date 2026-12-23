# AGENT PROMPT: Tailor & Boutique (Measurement Profile, Made-to-Measure Orders, WhatsApp Handoff)

## Step 0: Work inside this folder
This `AGENT_PROMPT.md` is already inside the project folder `tailor-boutique/`. Write every file **inside this same folder**. Do not create another project folder.

```
tailor-boutique/
├── AGENT_PROMPT.md     # this file (leave it)
├── README.md           # how to customise (brand, fabrics, stitching charges, WhatsApp)
├── index.html          # landing (hero, styles, fabrics, how it works, measurements, reviews, footer)
├── styles.html         # style catalogue with filters (panjabi, blouse, kurta, saree fall, suit, shirt)
├── style.html          # style details (reads ?id=...): fabric picker, options, stitching charge
├── fabric.html         # fabric library with filters, swatches, price per metre
├── measure.html        # measurement guide + saved measurement profile editor
├── order.html          # made-to-measure order form: style, fabric, measurements, delivery, WhatsApp
├── studio.html         # about the studio, tailors, process, care guide
├── policy.html         # privacy, terms, measurement/alteration, delivery and refund policy (tabs)
└── assets/
    ├── CREDITS.md      # source + licence of every online image used
    ├── css/style.css   # design tokens (CSS variables), swatch/thread effects, animations
    ├── img/            # fallback SVGs, logo, favicon, body-measure diagram (SVG)
    └── js/
        ├── config.js   # brand, WhatsApp number, charges, delivery, storage keys (EDIT HERE ONLY)
        ├── data.js     # styles, fabrics, options, measurement fields, tailors, reviews
        ├── measure.js  # measurement schema, validation, size hint, profile helpers
        ├── store.js    # shared order draft + measurement profile + toasts
        ├── app.js      # landing UI (filters, swatch interactions, scroll reveal)
        ├── styles.js   # catalogue logic
        ├── style.js    # style detail logic (fabric + options + price)
        ├── fabric.js   # fabric library logic
        ├── measure-page.js
        └── order.js    # order form + reference ID + WhatsApp message
```

## Goal
A refined **tailor and boutique website**: made-to-measure panjabi, kurti, blouse, three-piece, saree fall/pico, shirt, trousers and bridal pieces. Customers browse styles, pick a fabric (or bring their own), enter or reuse a **measurement profile**, choose options (collar, cuff, lining, embroidery, delivery date) and send the order to the studio on **WhatsApp** with a reference ID. The studio confirms measurements, price and delivery manually; payment is advance bKash/Nagad or cash on delivery. No backend, no cart checkout with card payments, no fitting-room booking engine.

## Quality bar: this is a premium, sellable theme
This site is sold as a **commercial website theme**, so it must look and feel like a top template on a premium marketplace, not a quick demo.
- **Own visual identity.** Follow the design direction below exactly. It must not look like a generic Tailwind starter (no default blue, no everything-centred layouts, no same-size card grids everywhere). Use asymmetric layouts, generous whitespace, editorial type and real craft cues (stitch lines, swatch stacks, thread colours).
- **Design tokens in one place.** Put colours, fonts, radius and shadows in `tailwind.config` (inline `<script>` before the Tailwind CDN config runs) **and** as CSS variables in `style.css`, so a buyer can rebrand the whole theme by changing a few values.
- **Typography.** Maximum two families. Fluid sizes with `clamp()`. Tight letter-spacing on large headings, comfortable line-height (1.6–1.7) on body text, max ~70 characters per line.
- **Spacing and depth.** 8px rhythm, consistent radius, layered soft shadows, hairline borders. Sections breathe (96–128px vertical padding on desktop).
- **States.** Every interactive element has hover, `focus-visible`, active and disabled states. Design empty, error, loading and success states too.
- **Micro-interactions.** Swatch selection with a thread-stitch underline, a measurement diagram that highlights the active field, button press feedback, image fade-in, smooth accordions, animated toasts, a subtle "stitch" divider that draws in on scroll. Animate only `transform` and `opacity`.
- **Mobile first.** Full-screen mobile menu with staggered links, sticky bottom action bar ("Start an order") on detail pages, 44px minimum tap targets, no horizontal scroll at 360px.
- **Real content.** No lorem ipsum. Realistic Bangladesh-context copy, fabric names (cotton, linen, endi silk, jamdani, katan, muslin, georgette, crepe), ৳ prices with Bangladeshi grouping, real areas.
- **Consistency.** Header, footer, drawer, WhatsApp bubble and toasts behave identically on every page.
- **SEO and sharing.** Unique `<title>` and meta description per page, Open Graph tags, favicon (SVG), JSON-LD (`ClothingStore` + `Product`) with price range.
- **Accessibility.** WCAG AA contrast, semantic landmarks, `alt` text, `aria-label` on icon buttons, keyboard navigation, focus trap in drawers/modals, `Esc` closes overlays, respect `prefers-reduced-motion`.
- **Performance.** No heavy libraries. Lazy-load images, set `width`/`height`, size CDN images through URL parameters.

## Dual theme: light and dark (required)
Every page ships with **both a light and a dark theme** of equal quality. Neither may look like an afterthought.
- The palette in the design direction defines this theme's **default** mood. Design the other theme as a true counterpart with the same identity (same accent hues, tuned for contrast). It must not be a simple colour inversion.
- Tailwind `darkMode: 'class'` on `<html>`. All colours come from CSS variables (`--bg`, `--surface`, `--surface-2`, `--text`, `--muted`, `--border`, `--primary`, `--accent`, `--shadow` …) defined for `:root` and `.dark`, and mapped into `tailwind.config` colours, so components never hardcode a theme colour.
- **Theme toggle** in the navbar and mobile menu (sun/moon icon with a smooth rotate/morph animation). First visit follows `prefers-color-scheme`; the choice is saved in `localStorage` (`tb.theme.v1`) and shared by all pages.
- **No flash:** a tiny inline script in `<head>` (before CSS paints) applies the saved/system theme class. Theme changes cross-fade colours in ~250ms (respect reduced motion).
- Check both themes for: AA contrast, fabric swatches (they must stay true to their real colour in both themes), stitch lines, soft shadows, form fields, focus rings, the measurement diagram, price chips, toasts, drawer, WhatsApp bubble, footer and the logo (provide light and dark variants).
- Set `<meta name="theme-color">` for both schemes and update it on toggle. Print styles (`@media print`) always use the light theme (the measurement sheet must print cleanly on one page).

## Tech rules (strict)
- Pure HTML, CSS, vanilla JavaScript. No frameworks, no build tools, no three.js.
- Tailwind CSS via CDN: `https://cdn.tailwindcss.com` (configure theme tokens with `tailwind.config`).
- Lucide icons via CDN, pinned: `https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js`. Call `lucide.createIcons()` after every dynamic render.
- Google Fonts: **"Cormorant Garamond"** or **"Fraunces"** for headings, **"Inter"** for body, **"Hind Siliguri"** for Bangla words.
- Opens by double-clicking `index.html`, no server needed (no `fetch` of local JSON; data lives in JS files).
- Fully responsive (test at 360px, 768px, 1024px, 1440px).

## Proven patterns to reuse (reference theme)
A reviewed theme in this kit already solves the shop mechanics well: `shopkhana/` in this repo (branch `main`: https://github.com/SyedAmirAli/templates/tree/main/shopkhana) (read `js/store.js`, `js/checkout.js` and the scripts at the bottom of `index.html` and `product.html`). **Learn the patterns, do not copy its look, copy or brand.**
- **One shared store module** (an IIFE exposing a small API on `window`, e.g. `window.Store = { draft, saveDraft, profile, saveProfile, toast, onChange }`) so the order draft and measurement profile stay in sync across pages.
- **A single order, not a bag.** This theme deliberately has no cart: one order = one style + one fabric + one measurement profile + options. Keep the draft in one object and show it in a persistent summary rail on every order-related page.
- **Event delegation with data attributes** (`data-style`, `data-fabric`, `data-option`, `data-field`, `data-open-drawer`) on `document`.
- **Safe storage:** versioned keys (`tb.draft.v1`, `tb.profile.v1`, `tb.orders.v1`), every `localStorage` read/write wrapped in `try/catch`, parsed data validated against the schema, unknown IDs dropped.
- **Escape every string** inserted with `innerHTML` through an `esc()` helper (names, notes, fabric names).
- **Forms:** 16px input text on mobile, `inputmode="decimal"` for measurements, correct `autocomplete`, Bangladesh district `<select>`, inline errors in one error box that scrolls into view, and numeric sanity checks.
- **Overlays:** drawer/modal/menu share one scrim, lock body scroll only while any overlay is open, return focus to the trigger on close, `Esc` closes the top one.
- **Listing UX:** search with a removable query chip, live result count, filter reset, designed "nothing found" state, "Show more" pagination, sort select.
- **Detail UX:** gallery with hover magnifier and full-screen viewer, tabs, sticky summary, related styles.
- **Engagement:** trust marquee that pauses on hover, testimonial slider, "load more" reviews, FAQ accordion, care-guide strip.

## Images and video assets (important)
- **Search the internet and use copyright-free assets loaded straight from their CDN.** Do not download them.
- Allowed sources: **Unsplash** (`images.unsplash.com`), **Pexels** (`images.pexels.com`, `videos.pexels.com`), **Pixabay** (`cdn.pixabay.com`), **Mixkit** (free video). Avatars: Unsplash portraits or `i.pravatar.cc`.
- **Every asset must match its context.** Panjabi shots show panjabi, kurti shows kurti, blouse shows a blouse, three-piece shows the set, fabric swatches show the actual weave/texture (jamdani, katan, linen, cotton, endi), the hero shows hand stitching or fabric being cut at a table with natural light, the studio page shows a tailor at work. Avoid unrelated runway photos and generic fashion filler. Keep one warm, natural-light mood.
- Open every URL once to confirm it loads and shows the right subject. Add size parameters (`?w=900&q=80&auto=format&fit=crop`).
- No assets from Google Images, brand websites, watermarked stock, or anything needing attribution you cannot give. No real brand logos.
- Every `<img>` needs `alt` text, `loading="lazy"` (except the hero), and an `onerror` fallback to a local SVG in `assets/img/`. Videos need a `poster` and `muted autoplay loop playsinline`.
- List every asset in `assets/CREDITS.md` (URL, source, what it shows, licence).

## Design direction: "Hand Stitch"
- Mood: quiet craft, measured, personal. A studio that remembers your measurements and your mother's number. Warm paper, deep ink, thread accents — never a bridal-gold explosion.
- Palette (light): paper `#FAF6F0`, surface `#FFFFFF`, ink `#1B1614`, muted `#6E6058`, hairline `#E8DED3`, deep indigo `#1F2A4A` (structure), thread marigold `#D98A2B` (primary accent), deep rose `#9B3B4E` (secondary), olive `#6B7350` (tertiary swatch only).
- Palette (dark): base `#12100F`, surface `#191614`, surface-2 `#211D1A`, text `#F3EAE2`, muted `#B4A69C`, border `#332C27`; indigo deepens to a midnight panel, marigold becomes the leading accent with a soft glow, rose stays for detail.
- Type: Cormorant Garamond (or Fraunces) headings at light weights with italic accents; Inter for UI; letterspaced small-caps eyebrow labels ("MEASURED BY HAND · SINCE 2014").
- Shape: 18–22px cards, thin 1px rules, a repeating "stitch" dashed divider on section breaks, circular swatch chips with a 1px inner ring.
- **Hero signature:** a tall fabric/stitching photo in a soft frame, an italic headline word overlapping the edge, a floating "measurement card" with three mono values (chest, length, sleeve) that animates in, and a compact "start your order in 3 steps" strip. A thin marigold stitch line runs across the hero bottom.
- **Style cards:** portrait image with a soft shadow, style name, style code (`PNJ-04`), "from ৳X stitching", fabric-count chip, "Choose fabric". Hover lifts the image and reveals the code in mono.
- **Measurement editor:** an SVG body diagram with named points that highlight when the matching input is focused, plus a "how to measure" side panel with illustrations/icons and a "use my last profile" picker.

## Landing page sections (index.html)
1. Announcement strip: "Eid stitching slots are open — order 10 days ahead" (date-driven copy from config, fallback to a generic delivery note).
2. Navbar: logo, links (Styles, Fabrics, Measurement guide, How it works, Studio, Contact), **theme toggle**, **"My measurements"** ghost button and a marigold **"Start an order"** button.
3. **Hero** with fabric photo, measurement card, italic headline and CTA pair.
4. Trust marquee (hand-stitched finishing, free first alteration, fabric or bring-your-own, measurement profile saved, delivery nationwide).
5. **Styles:** tabs (Panjabi, Kurti, Blouse, Three-piece, Shirt, Trousers, Saree fall/pico, Bridal), grid with filters (occasion, silhouette, sleeve, price band), search, sort, 12+ styles.
6. **Fabric library teaser:** swatch grid with names and price per metre, "Browse all fabrics" → `fabric.html`.
7. **How it works:** 4 steps — Pick a style → Choose fabric or bring your own → Save your measurements → Confirm on WhatsApp, stitch, deliver.
8. **Measurement teaser:** the SVG diagram preview + "why measurements matter" copy + "Open the guide" CTA.
9. **Studio proof:** tailor cards with years of experience and speciality, atelier photos, "we send a progress photo on WhatsApp" strip.
10. **Delivery & timelines:** table of style → stitching time → delivery window, plus rush-order note (subject to availability).
11. Reviews (name, style, city, stars), care guide strip, FAQ accordion (fabric, alterations, rush orders, out-of-town measurements, returns).
12. **Big footer**.

## Data (data.js)
```js
styles:    [{ id, code, name, nameBn, category: "panjabi"|"kurti"|"blouse"|"threepiece"|"shirt"|"trousers"|"saree"|"bridal",
              image, gallery: [], stitchingFrom, stitchingTo, days, options: ["collar","cuff","lining","embroidery"],
              recommendedFabrics: ["cotton","linen"], summary, includes: [], care: "..." }]
fabrics:   [{ id, name, nameBn, type: "cotton"|"linen"|"silk"|"jamdani"|"katan"|"georgette"|"crepe"|"muslin",
              color, hex, pricePerMetre, image, swatch, width: 44, note }]
options:   [{ id, label, price, group: "collar"|"cuff"|"lining"|"embroidery"|"extra", note }]
measFields:[{ id: "chest", label, unit: "in", min, max, group: "upper"|"lower"|"whole", help: "..." }]
tailors:   [{ name, role, years, speciality, image }]
reviews:   [{ name, style, city, rating, text, date }]
```
At least 12 styles, 16 fabrics, 10 options, 14 measurement fields and 6 reviews. Stitching prices are **from** prices and must be labelled as such.

## Config (config.js): the owner edits only this
```js
const CONFIG = {
  brandName: "YOUR TAILOR STUDIO",
  tagline: "Measured once. Remembered forever.",
  refPrefix: "TB",
  whatsappNumber: "8801XXXXXXXXX",     // international format, no + or spaces
  currency: "৳",
  studio: { address: "Studio address, Dhaka", hours: "Sat–Thu 10:00–20:00", phone: "01XXXXXXXXX", mapUrl: "#" },
  charges: { deliveryInsideDhaka: 80, deliveryOutside: 160, rushPercent: 30, alterationFree: true },
  timelines: { standardDays: 7, rushDays: 3, bridalDays: 21 },
  fabric: { bringYourOwn: true, metresByStyle: { panjabi: 2.5, kurti: 2.25, blouse: 1, threepiece: 7.5, shirt: 2.25, trousers: 1.75 } },
  payments: { advancePercent: 50, bkash: "01XXXXXXXXX", nagad: "01XXXXXXXXX" },
  storageKeys: { draft: "tb.draft.v1", profile: "tb.profile.v1", orders: "tb.orders.v1", theme: "tb.theme.v1" }
};
```
Never hardcode these values elsewhere. Read them everywhere through `CONFIG`. Show the advance amount, rush surcharge and delivery fee clearly **before** submit, and state that stitching starts only after the studio confirms measurements and advance on WhatsApp.

## Style page (style.html?id=...)
- Gallery (hover magnifier, full-screen viewer), name + Bangla name, style code in mono, category, "stitching from ৳X", stitching days, what's included.
- **Fabric picker:** recommended fabrics as swatches with price per metre and metres needed (from `CONFIG.fabric.metresByStyle`), plus a "Bring my own fabric" option that zeroes the fabric cost and shows a note.
- **Options:** collar, cuff, lining, embroidery level, extra (pocket, monogram, contrast piping) with prices.
- **Live price rail:** stitching + fabric + options + rush (if chosen), shown as a breakdown, with "Continue to measurements" → `order.html?style=<id>`.
- Size hints (S/M/L reference ranges from `measFields`) with a clear note that ready sizes are only a starting point.
- Related styles, care note, designed "not found" state.

## Fabric page (fabric.html)
- Swatch grid with filters (type, colour family, price band), search, sort; each card shows name, type, width, price/metre, "in stock" chip (sample data, labelled) and "Use in my order".
- Fabric detail in a modal/drawer: large swatch, texture close-up, drape note, care, metres needed for the currently chosen style, "Add to order".
- A "not sure which fabric?" block that opens WhatsApp.

## Measurement pages (measure.html)
- **Guide:** the SVG body diagram with labelled points, per-field instructions (how to measure chest, shoulder, sleeve, length, waist, hip, inseam…), tips (measure over light clothing, keep the tape level, don't pull tight), unit toggle inches/cm with conversion.
- **Profile editor:** all fields grouped (upper body, lower body, whole body), numeric inputs with min/max validation, optional notes ("prefer a looser fit"), a "fit preference" select (slim/regular/relaxed), and a saved profile with last-updated date.
- **Save/restore:** store the profile in `localStorage` under `CONFIG.storageKeys.profile`, offer "use my saved profile", "edit", and "clear" (with confirm). Never imply the profile is stored on a server.
- **Print/export:** "Print measurement sheet" (print styles, one page) and "Copy as text" for WhatsApp.
- Unit conversion must round to one decimal and never drift when toggling repeatedly.

## Order page (order.html)
- Persistent summary rail: style, fabric (or own fabric), options, estimated price, rush toggle, delivery estimate date.
- Step 1 — **Measurements:** pick a saved profile or fill the form (grouped, validated), fit preference, optional height/weight as a helper only.
- Step 2 — **Delivery:** name, phone (BD validation), district + area, full address, landmark, preferred delivery window, "pickup from studio" option.
- Step 3 — **Payment & notes:** advance payment method (bKash/Nagad with transaction ID, or "pay advance at studio"), free-text notes, reference photo hint ("send a reference photo on WhatsApp"), required acknowledgement that measurements are correct to the best of their knowledge.
- Step 4 — **Review:** full breakdown, advance due (from `CONFIG.payments.advancePercent`), balance on delivery, estimated ready date computed from `CONFIG.timelines` and rush, then send to WhatsApp.
- One error box, inline errors, disabled submit until valid. Never promise an exact fit or a guaranteed date — say "subject to confirmation".

## WhatsApp handoff and bubble
- Every order opens `https://wa.me/<CONFIG.whatsappNumber>?text=<encodeURIComponent(message)>` in a new tab. Nothing is sent until the customer presses send in WhatsApp. The studio confirms and manages everything **manually** on WhatsApp.
- Message shape (skip empty optional fields, keep under ~1,800 characters, include the reference ID):
  ```text
  🧵 NEW TAILORING ORDER — Ref: TB-261205-H9V2

  👤 Name: ... · 📞 ... · 📍 Area: ...
  ✂️ Style: Panjabi · PNJ-04 (Classic Band Collar)
  🧶 Fabric: Katan silk · 2.5 m · Navy (or "Bringing my own")
  ⚙️ Options: Mandarin collar, Lining, Monogram
  📏 Measurements (in): Chest 40 · Shoulder 17.5 · Sleeve 24 · Length 42 · Waist 34 …
  🧍 Fit preference: Regular · Height 5'9" · Weight 72 kg
  🗓️ Delivery: Sat 13 Dec · Advance ৳2,450 (bKash · TrxID ...)
  💰 Stitching ৳3,200 + Fabric ৳2,400 + Options ৳600 − Total ৳6,200
  📝 Note: ...
  ```
- Every submission gets a **reference ID** (prefix + date + 4 random characters, e.g. `TB-261205-H9V2`) shown on the success screen and at the top of the message; save the last 20 orders locally (without full measurements if the user opts out — offer a "don't save my measurements on this device" toggle).
- Success screen: animated check, reference ID with copy, ready-date estimate, "Open WhatsApp again", "Print order sheet", "Start another order".
- Next to the send button: a line saying nothing is charged online and that the order is confirmed only after the studio replies, plus links to the alteration/refund tabs of `policy.html`.
- **Floating WhatsApp bubble** on every page: fixed bottom-right, WhatsApp green, soft pulse ring, tooltip ("Send us a reference photo") on hover and once after 4s on first visit. It must never overlap back-to-top, toasts or the mobile sticky bar.

## studio.html
- Story of the studio, atelier photos, tailor cards, process timeline (consult → measure → cut → stitch → finish → deliver), quality checks, "we send progress photos" promise, careers/apprenticeship placeholder, map link and hours.

## Big footer
Rich, multi-column footer (a selling point of the theme):
- Brand column: logo, short about text, social icons (Facebook, Instagram, YouTube, TikTok, WhatsApp).
- Shop column (styles by category), Fabric column (types, new arrivals placeholder), Studio column (about, tailors, process, careers placeholder).
- Help column: measurement guide, delivery timelines, alterations, care guide, returns, FAQ.
- Contact column: WhatsApp (click to chat), phone, email, address, hours, "Get directions".
- A "How it works" mini strip and a WhatsApp CTA ("Not sure about fabric? Send a photo of the occasion").
- Bottom bar: copyright with auto year, links to `policy.html` tabs, payment chips as styled text (no real logos), back-to-top button.

## policy.html and README.md
- `policy.html` tabs: Privacy (measurements are personal data), Terms, Measurement & fit (who is responsible, free first alteration), Delivery & timelines, Cancellation & refunds, Fabric care. Honest demo wording, not legal advice.
- `README.md`: theme overview, file map, how to change brand/colours/fonts, how to edit styles/fabrics/options/prices, how metres-needed and advance are calculated, how the measurement profile is stored (local only), how WhatsApp ordering works, image sources and a short "sell this theme" checklist.

## Quality checklist (verify every item before finishing)
- [ ] All files inside `tailor-boutique/`; works by opening `index.html`; no console errors.
- [ ] One-order flow is consistent: style, fabric, options, measurements and delivery survive page navigation and reload.
- [ ] Price breakdown is correct (stitching + metres × price + options + rush) and updates instantly when any option changes.
- [ ] Unit toggle converts inches/cm without drift; measurement validation catches empty, non-numeric, out-of-range and absurd values.
- [ ] "Bring my own fabric" correctly zeroes the fabric cost and changes the WhatsApp line.
- [ ] Advance amount, balance and ready-date estimate are computed from config, not hardcoded.
- [ ] WhatsApp message matches the shape, includes the reference ID and stays under the size limit.
- [ ] Both themes polished; toggle saved across pages; no flash; system preference respected.
- [ ] Images match context, load, have fallbacks and complete credits.
- [ ] Meta, Open Graph, JSON-LD, favicon, README and policy complete.
- [ ] Layout checked at 360px, 768px, 1024px, 1440px; no horizontal scroll; keyboard, reduced motion and print styles (measurement sheet on one page) respected.

## Output
Build in this order: `index.html` → `styles.html` → `style.html` → `fabric.html` → `measure.html` → `order.html` → `studio.html` → `policy.html` → `README.md`. Write files in full (no TODO placeholders). Finish with a short guide to editing styles, fabrics, options, stitching prices, timelines, advance rules and WhatsApp.
