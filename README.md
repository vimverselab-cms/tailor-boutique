# Sui & Suto Atelier

A made-to-measure tailor and boutique theme for Bangladesh in a quiet "Hand Stitch" look: warm paper, deep ink and marigold thread, an arched hero with a floating measurement card, a filterable style book, a fabric library with swatches and price per metre, a measurement guide with an interactive body diagram and saved profiles, and a four-step order that computes stitching, fabric, options, rush, delivery, advance and ready date before handing the order to WhatsApp with a reference ID.

**Live preview:** https://vimverselab-cms.github.io/tailor-boutique/

An [Astro](https://astro.build) theme for the Vimverse Lab CMS. Pages: `/`, `/fabric`, `/measure`, `/order`, `/policy`, `/studio`, `/style`, `/styles`.

## What this theme does

A made-to-measure tailor and boutique site for Bangladesh in a quiet "Hand Stitch" look: warm paper, deep ink, indigo structure and marigold thread, Cormorant Garamond headlines with italic accents, dashed stitch dividers that draw in on scroll and circular fabric swatches. Customers browse styles, pick a fabric (or bring their own), enter or reuse a measurement profile, choose options and send the order to the studio on WhatsApp with a reference ID. There is no backend, card payment or fitting-room booking: the studio confirms measurements, price and date by hand, and the advance is paid by bKash, Nagad or at the studio.

| Page | Route | What it holds |
|---|---|---|
| Landing | `/` | announcement strip from config dates, arched hero with a floating measurement card (shows your saved profile if any) and a 3-step strip, trust marquee, style book with category tabs, search, filters, sort and "Show more", fabric swatch teaser, how it works, measurement teaser with the live body diagram, tailors and atelier photos, delivery and timelines table, reviews slider, care strip, FAQ |
| Styles | `/styles?cat=panjabi` | the full catalogue; filters are kept in the URL |
| Style | `/style?id=classic-band-panjabi` | gallery with hover magnifier and full-screen viewer, fabric picker (recommended swatches, all fabrics, bring my own), options, live price rail with rush, size hints, tabs, related styles, sticky mobile action bar, designed not-found state |
| Fabrics | `/fabric?type=silk` · `/fabric?id=katan-navy` | swatch grid with type, colour family, price band, stock and search filters, detail drawer with close-up, drape, care and metres for the chosen style, "Use in my order" |
| Measurements | `/measure#profile` | guide with diagram and per-field instructions (inch/cm ranges), tips, saved profiles (several per device), validation, print sheet, copy as text, clear with confirmation |
| Order | `/order?style=…` | piece chooser, 4 steps (measurements, delivery, payment & notes, review), summary rail, WhatsApp hand-off, success screen, last orders on this device |
| Studio | `/studio#visit` | story, atelier, tailors, process timeline, quality checks, apprenticeships, visit card with hours and map |
| Policy | `/policy#refunds` | tabs: privacy, terms, measurement & fit, delivery & timelines, cancellation & refunds, fabric care |

## Customise

Page texts, headlines, buttons and photos are edited in the CMS visual editor (stored in `content/data/*.json`, page SEO in `content/seo/*.json`). Business data lives in two plain script files in `public/assets/js/`:

| Change | Where |
|---|---|
| Brand name, tagline, WhatsApp number, studio address, hours, phone, email, map link, social links | `config.js` → `brandName`, `whatsappNumber`, `studio`, `social` |
| Announcement strip (date windows) and fallback note | `config.js` → `announcements`, `announcementFallback` |
| Delivery fees, rush surcharge %, free first alteration | `config.js` → `charges` |
| Standard, rush and bridal days | `config.js` → `timelines` |
| Metres of fabric per style category, bring-your-own | `config.js` → `fabric.metresByStyle`, `fabric.bringYourOwn` |
| Advance %, bKash and Nagad numbers | `config.js` → `payments` |
| Reference prefix and storage keys | `config.js` → `refPrefix`, `storageKeys` |
| Styles (code, name, Bangla name, category, photos, "from" and "to" stitching prices, option groups, recommended fabric types, filters, summary, includes, care) | `data.js` → `styles` |
| Fabrics (type, colour, swatch hex, price per metre, width, stock, photo, drape, care) | `data.js` → `fabrics`, `fabricTypes`, `colorFamilies`, `fabricBands` |
| Options and their prices | `data.js` → `optionGroups`, `options` (`for` limits an option to some categories) |
| Measurement fields, ranges, help text, S/M/L reference ranges, fields needed per category | `data.js` → `measFields`, `measFor` |
| Tailors, reviews, FAQs, care guide, process steps, districts, delivery windows | `data.js` → `tailors`, `reviews`, `faqs`, `care`, `process`, `districts`, `deliveryWindows` |
| Colours (light) | `content/globals/theme.json` in the CMS, or `:root` in `public/assets/css/style.css` |
| Colours (dark), fonts, radius, shadows | `html.dark` and the tokens at the top of `style.css`; Tailwind names in `public/assets/js/tailwind.config.js` |

### Add a style

Copy one object in `styles`, give it a unique `id` (used in `/style?id=`) and a code such as `PNJ-12`, choose a `category`, list the option groups it offers (`collar`, `cuff`, `lining`, `embroidery`, `extra`) and the fabric types that suit it. Images are Unsplash photo ids (`photo-…`); `Store.photo(id, width)` builds the sized URL. Set `days` to override the standard timeline, `noRush: true` for pieces that need fittings, and `ownFabricOnly: true` for finishing services such as saree fall and pico.

## How prices are calculated

All figures come from `Store.quote()` in `store.js`, so the style page, the order rail, the review step and the WhatsApp message always agree:

- **Stitching** = the style's `stitchingFrom` price, always labelled "from".
- **Fabric** = metres needed × price per metre. Metres come from `config.js → fabric.metresByStyle[category]` (or a style's own `metres`). "Bring my own fabric" makes it ৳0.
- **Options** = the sum of the chosen options. Collar, cuff, lining and embroidery allow one choice each; extras can be combined.
- **Rush** = `charges.rushPercent` of stitching + options, only for styles that allow it.
- **Delivery** = `deliveryInsideDhaka` when the district is Dhaka, `deliveryOutside` otherwise, ৳0 for studio pickup.
- **Advance** = `payments.advancePercent` of the total, rounded to ৳10; **balance** = total − advance.
- **Ready date** = today + the style's days (standard, bridal or its own `days`, or `rushDays` for rush; heavy zari adds 4 days), moved to Saturday if it falls on a Friday. Delivery estimate adds 1 day inside Dhaka and 3 outside. Every date is shown as "subject to confirmation".

## Measurement profiles

Profiles are stored only in the visitor's browser (`localStorage` key `tb.profile.v1`); nothing is sent anywhere until the visitor sends the WhatsApp message. Values are kept in inches and only displayed in centimetres, rounded to one decimal, so switching units never drifts. Validation catches empty required fields, non-numbers, values outside each field's range and combinations that do not add up (shoulder wider than the chest allows, inseam longer than the trouser length, wrist larger than the bicep and so on). The order page asks only for the fields its category needs (`measFor`), with "Show all fields" for the rest.

## How the WhatsApp order works

1. The visitor picks a style and fabric, adds measurements, delivery and advance payment method, ticks the acknowledgement and reviews the order. The draft is saved in the browser as they go (`tb.draft.v1`).
2. **Send order on WhatsApp** validates every step, creates a reference such as `TB-261223-K7Q2` and opens `https://wa.me/<whatsappNumber>?text=…` with name, phone, area and address (or studio pickup), style and code, fabric and metres (or "Bringing my own"), options, rush, measurements, fit preference, height and weight, delivery estimate, advance and payment method, the price line and notes. Blank optional lines are skipped and free text is shortened so the message stays under about 1,800 characters.
3. Nothing is sent until the visitor presses send in WhatsApp. The success screen shows the reference with a copy button, the ready-date estimate, "Open WhatsApp again", "Print order sheet" and "Start another order".
4. The last 20 orders are listed on the device, without measurements if the visitor ticks "Don't save my measurements in the order history".

## Sell this theme

- Set the brand, studio contact, WhatsApp, bKash and Nagad numbers and charges in `config.js`.
- Replace the sample styles, fabrics, tailors and photos with your own, and check every stitching price and metres-per-style value with your cutter.
- Replace the sample reviews with real ones, or remove the reviews block in the CMS.
- Rewrite the policy page with your own terms (the shipped text is sample wording, not legal advice).
- Check both themes, print the measurement sheet once, and send yourself a test order.

## 1. Fork

Open https://github.com/vimverselab-cms/tailor-boutique and press **Fork**, choosing your own account or organization.
A fork of a public repository is also public.

## 2. Install in the CMS with the GitHub App

1. Sign in to your CMS admin as the site admin.
2. Open **Setup** and press **Connect GitHub**.
3. Install the CMS GitHub App on the account that holds your fork, and give it access to that repository.
4. Choose **Choose existing**, pick the fork and finish the wizard. The CMS detects the theme by
   `cms.config.json` and `src/cms/`, so it installs nothing over your files.
5. At the deploy step choose **hosting platform deploys it**.
   Leave **Run the CMS checks on GitHub Actions** off. This theme uses pnpm, and the workflows the CMS writes
   (CI, SSH, FTP) use npm. For your own server, use the files in `workflows/` of this repository instead.

One CMS admin manages one site, and one repository can belong to only one site.

## 3. Deploy

### GitHub Pages (already set up)

The workflow `.github/workflows/pages.yml` publishes the site on every push to `main`. In your fork open
**Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**, then run the workflow once from the
**Actions** tab. The address is `https://<your-account>.github.io/<repository>/`. If you add a custom domain under
**Settings → Pages**, the next run builds for the domain automatically.

### Vercel

1. At https://vercel.com/new import your fork. Vercel detects Astro (install `pnpm install`, build `pnpm build`, output `dist`).
2. Set the Node.js version to 22.
3. Add these environment variables, then deploy (no base path is needed):

| Variable | Value |
|---|---|
| `PUBLIC_SITE_URL` | your address, for example `https://www.example.com` |
| `PUBLIC_CMS_ADMIN_ORIGINS` | optional. The CMS admin addresses allowed to edit visually. Not set, `https://8000.syedamirali.me` and `https://cms.vimverselab.com` are allowed. Set your own list to replace them, or `none` to allow no admin |

## 4. Custom domain

1. In the Vercel project open **Settings → Domains** and add your domain.
2. At your DNS provider create the records Vercel shows (usually an `A` record for the root domain and a
   `CNAME` for `www`). Vercel issues the HTTPS certificate when they resolve.
3. In the CMS open **Settings → Live address** and enter the same address. Redeploy if you changed
   `PUBLIC_SITE_URL`.

### Which CMS admins may edit the site

The visual editor only answers a CMS admin whose address is on a list. By default that list is
`https://8000.syedamirali.me` and `https://cms.vimverselab.com`. Change it with the variable
`PUBLIC_CMS_ADMIN_ORIGINS` (comma-separated, replaces the defaults) or switch it off with `none`:

- GitHub Pages: repository **Settings → Secrets and variables → Actions → Variables**, name `CMS_ADMIN_ORIGINS`.
- Vercel: **Settings → Environment Variables**, name `PUBLIC_CMS_ADMIN_ORIGINS`.
- Locally: `.env`, see `.env.example`.

## Edit the content

| What | Where |
|---|---|
| Page texts, links, images | visual editor, stored in `content/data/` |
| Page titles and descriptions | `content/seo/` |
| Colours | `content/globals/theme.json` |
| Styles, fabrics, options, measurement fields, tailors, reviews, stitching prices, charges, timelines, advance rules and the WhatsApp number | `public/assets/js/config.js` and `public/assets/js/data.js` (not editable in the CMS) |

All businesses, people and organisations shown are fictional samples. Before going live, replace the sample names,
phone and WhatsApp numbers, addresses, prices and photos.
The photos load from free stock libraries; each one is listed in [CREDITS.md](CREDITS.md).

## Licence

The theme is released under the [MIT licence](LICENSE). Third-party images, fonts, icons and libraries are not
covered by it and keep their own licences.

## Develop

Needs Node.js 22.12 or newer and [pnpm](https://pnpm.io) 10.

```bash
pnpm install
pnpm dev
pnpm cms:check && pnpm build
```

Rules for developers and coding agents are in [AGENTS.md](AGENTS.md), and how the site works with the CMS in [CMS.md](CMS.md).
