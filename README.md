# The Better Chips

Next.js site. One page: preloader, scroll-driven chopping hero, then the sections in `src/components/sections`. All copy, contact details, video captions and photo credits are in `src/content.ts`.

- `npm run dev` starts the site
- `public/img/real` holds cut-out photographs. Most come from Wikimedia Commons under licences that require the credits shown in the footer.
- `public/video` holds clips from the brand's Instagram, plus `cut-long.mp4` from Mixkit (Stock Video Free License).

Hero: `hero/photoScene.ts` places every slice, `hero/timing.ts` sets the pacing and the colour behind each ingredient.
