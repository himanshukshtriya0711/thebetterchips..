# What has been checked

Read this before testing. Rerun only what a change can affect, plus anything listed as never tested.

| Area | Result | Date | Rerun when these change |
| --- | --- | --- | --- |
| Hero chips: ring, snap, tap on a chip, 20 quick presses, 360, 390 and 1366 px wide, reduced motion | Pass, 102 to 145 fps | 2026-12-28 | `src/components/hero/` |
| Sounds: chip crunch on the break, pouch rustle within 0.1 s of adding a pack, silent when taking one out | Pass, once the page has had a click about 2 s earlier. The very first click on a page can be silent: the browser is still opening the speakers | 2026-12-28 | `sound.ts`, `crunch.ts`, `rustle.ts`, `cart.ts`, `SiteHeader.tsx` |
| No sample requests left on the home page, products page or phone menu | Pass | 2026-12-28 | `src/content.ts`, `src/components/sections/`, `SiteHeader.tsx` |
| Hero link to a product page | Pass | 2026-12-28 | `src/components/hero/` |
| Chop scene and its ending (new text, bananas on top of the bowl): 1920, 1600, 1366, 390 and 360 px wide, nothing overlaps or is cut off | Pass, by screenshot | 2026-12-28 | `src/components/hero/`, hero text in `src/content.ts` |
| "No palm oil" section with the long text, 360 to 1920 px wide, and the cut to "Clean label" | Pass, by screenshot | 2026-12-28 | `Beliefs.tsx`, `beliefs.module.css`, its text in `src/content.ts` |
| "Clean label" section: long text, back of the pack, magnifying glass following the cursor, 360 to 1920 px wide, the cuts before and after it | Pass, by screenshot | 2026-12-28 | `Beliefs.tsx`, `beliefs.module.css`, its text in `src/content.ts` |
| "Tradition, with a modern twist." section: text, packs rising out of the kadhai, 360 to 1920 px wide, the cuts before and after it | Pass, by screenshot | 2026-12-28 | `Beliefs.tsx`, `beliefs.module.css`, its text in `src/content.ts`, pack photos |
| "Order on WhatsApp" in the cart and on the checkout page: number, message, own tab, 360, 390 and 1366 px, with and without prices | Pass. WhatsApp itself was blocked, so no message was sent | 2026-12-28 | `src/shop.ts`, `CartView.tsx`, `CheckoutView.tsx`, `contact` in `src/content.ts` |
| Build, types, lint | Pass | 2026-12-28 | Any code |
| Admin login, orders, payments, webhook (42 checks) | Pass, with a stand-in for Razorpay | 2026-12-28 | `src/server/`, `src/admin/`, `src/app/api/` |
| Add and remove flavours, stock switches, nutrition, Instagram videos, photos, own orders, admin on a phone | Pass, run in parts | 2026-12-25 | `src/admin/`, `src/server/`, `src/content.ts` |
| Cart "Build your box": add, remove, 20 pack limit, reload, copy the message, 390 and 1366 px, with and without prices | Pass | 2026-12-28 | `src/components/shop/`, `src/shop.ts` |
| Customer flow: products, cart, checkout | Pass, with a stand-in for Razorpay | 2026-12-28 | `src/components/shop/`, `src/shop.ts`, `src/app/api/checkout/` |

## Never tested

- The hero chips with one, two, four or five flavours
- The new cart page with an out of stock flavour, or with four or five flavours
- A real WhatsApp message arriving on the order number
- Emptying the WhatsApp number in the admin panel (the cart should lead to the checkout again)
- Real Razorpay account, real Supabase database
- A real phone, Safari, Firefox
- The crunch and the rustle by ear: only timing and loudness were measured
- The kadhai with fewer than three flavours, or with another photo put there from the admin panel
- Saving the longer "Clean label" text (limit now 1000 characters) or a new back photo from the admin panel
