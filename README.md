# Akasalore landing page

Static site in English (`/`) and Indonesian (`/id/`). Serve the folder with any static host.

- Edit the English pages and `id.json`, then run `node build.mjs`. It fails if a text has no translation.
- `downloads/akasalore-extension.zip` is the public build of the extension. The Android button points to the sync server.
- Subscription: prices are in `subscribe.html`, `index.html` (USD) and `id.json` (IDR). Put the payment page addresses in `checkout` in `assets/site.js` to turn the button on.
- Search data (canonical, hreflang, link previews, structured data, `sitemap.xml`, `robots.txt`) is written by `build.mjs`. The site address is `SITE` at the top of that file.
- When a new version ships, replace the ZIP and update the version numbers on the page.

Fonts: Nunito and Literata, SIL Open Font License (`assets/fonts`).
