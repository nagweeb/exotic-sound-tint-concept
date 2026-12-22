# Exotic Sound & Tint website

A website concept for Exotic Sound & Tint in Salisbury, Maryland. It is not the shop's official website. The photos belong to their owners and are not licensed for reuse.

Static Astro site: Home, Services, Our Work, About, Contact, Privacy and a 404 page.

    npm install
    npm run dev
    npm run build

- `SITE_URL` and `BASE_PATH` set the address. The default folder is `/exotic-sound-tint-concept`.
- `src/data/site.ts`: `ownerApproved` stays `false` until the owner signs off. It keeps the site out of search and holds back structured data and the sitemap. `quoteEndpoint` turns on direct form delivery.
- `src/data/shop.ts`: phone, address, hours, email.
- Hero light sequence: timings in `src/components/Hero.astro`, light mixing in `src/scripts/light.ts`. The light masks are cut by `scripts/lightC.py` and `lightA.py` in the separate photo-source folder.
- `node scripts/controls.mjs` tests every control against `astro preview --port 4372`.
- Every push to `main` builds and publishes to GitHub Pages.
- Update `src/pages/privacy.astro` whenever a form service, map, tracker or other outside service changes.
