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
| "Stays fresh" section with the long text, 360 to 1920 px wide, and the cut before it | Pass, by screenshot | 2026-12-28 | `Beliefs.tsx`, `beliefs.module.css`, its text in `src/content.ts`, first pack photo |
| "Proudly from Uttar Pradesh" section: story, packs staying beside it, five beliefs, 360 to 1920 px wide | Pass, by screenshot | 2026-12-29 | `Roots.tsx`, `roots.module.css`, its text in `src/content.ts` |
| "From farm to pack" 3D scene: every step and the changes between them, 360 to 1920 px wide, reduced motion, still photos when WebGL is off | Pass, by screenshot. While scrolling: 125 fps at 390 and 1366 px, 79 fps at 1920 px, on this laptop | 2026-12-29 | `Process.tsx`, `processScene.ts`, `process.module.css`, first pack photo |
| Build, types, lint | Pass | 2026-12-29 | Any code |
| Admin login, orders, payments, webhook, saving the long texts (45 checks) | Pass, with a stand-in for Razorpay | 2026-12-29 | `src/server/`, `src/admin/`, `src/app/api/` |
| Add and remove flavours, stock switches, nutrition, Instagram videos, photos, own orders, admin on a phone | Pass, run in parts | 2026-12-25 | `src/admin/`, `src/server/`, `src/content.ts` |
| Cart "Build your box": add, remove, 20 pack limit, reload, copy the message, 390 and 1366 px, with and without prices | Pass | 2026-12-28 | `src/components/shop/`, `src/shop.ts` |
| Customer flow: products, cart, checkout | Pass, with a stand-in for Razorpay | 2026-12-28 | `src/components/shop/`, `src/shop.ts`, `src/app/api/checkout/` |
| Phone speed: 390 px at 3x, processor 4x slower, slow 4G, production build | Usable after 5.4 s (was 15.5 s), 524 KB before it opens (was 1997 KB). Process scene 41 fps (was 22), first screen 64 (was 29), Why TBC 37 (was 30), promises 38 (was 33). One stall of about 1.6 s remains when the first video starts; it does not get shorter with a faster processor, so it may be this computer's graphics. Not confirmed on a real phone | 2026-12-29 | `phone.ts`, `place.ts`, `src/components/hero/`, `processScene.ts`, `Process.tsx`, `Beliefs.tsx`, `Story.tsx`, `Reel.tsx` |
| Hero, pack opened by touch and by cursor, promises, process scene after the speed work, 390 and 1366 px; process with reduced motion and without WebGL at 390 px | Pass, by screenshot | 2026-12-29 | the same files |
| Page not found (status 404, also for an unknown flavour), grey shapes in cart, checkout and admin login | Pass, 390 and 1366 px | 2026-12-29 | `not-found.tsx`, `lost.module.css`, `shop.module.css`, `Skeleton.tsx` |
| Security headers, cache headers, cookie flags, limits on checkout and payment check, broken or huge requests, no file blocked by the policy on six pages | Pass. Razorpay's real window and Instagram's player were not reachable, so the policy is untested with them | 2026-12-29 | `next.config.ts`, `limit.ts`, `auth.ts`, `src/app/api/` |
| Admin, 53 checks: everything from before plus own buttons in nine places, unsafe links refused, added promise, added value, small headings | Pass | 2026-12-29 | `src/admin/`, `src/server/`, `src/content.ts`, `Buttons.tsx` |
| Structured data, llms.txt, manifest, icons | Pass: present and readable. Not run through Google's own test | 2026-12-29 | `src/app/page.tsx`, `src/app/products/`, `llms.txt/route.ts`, `JsonLd.tsx` |
| Customer flow with test prices, WhatsApp order, cart counters | Pass, after all of the above | 2026-12-29 | `src/components/shop/`, `src/shop.ts`, `src/app/api/` |
| Error pages (`error.tsx`, `global-error.tsx`), upload limit | Never tested | | |
| Going back and forward, 12 routes between home, products, cart, an unknown page and another site: the page scrolls, the packs, chips and process scene come back, video sound stops when leaving. 390 and 1366 px | Pass. Before the fix, going back to the home page left the scroll locked | 2026-12-30 | `curtain.ts`, `Preloader.tsx`, `src/components/hero/`, `Process.tsx`, `processScene.ts`, `Reel.tsx`, `place.ts` |

## Never tested

- The hero chips with one, two, four or five flavours
- The new cart page with an out of stock flavour, or with four or five flavours
- A real WhatsApp message arriving on the order number
- Emptying the WhatsApp number in the admin panel (the cart should lead to the checkout again)
- Real Razorpay account, real Supabase database
- A real phone, Safari, Firefox (the 3D process scene above all)
- The crunch and the rustle by ear: only timing and loudness were measured
- The kadhai with fewer than three flavours, or with another photo put there from the admin panel
- Saving a new back photo for "Clean label" from the admin panel
