# Link-preview card

The 1200 × 630 image shown when the site is shared in Slack, LinkedIn, WhatsApp or X:
`src/app/opengraph-image.png`, with its alt text in `opengraph-image.alt.txt`. Next.js adds it to every page.

- `card.html`: the card, using the site's font, photo and Moon still.
- `render.mjs`: opens the card in headless Chromium and saves the PNG.

Re-render after changing the name, role, availability line or address:

```sh
npm i --no-save playwright
npx playwright install chromium
node tools/social-card/render.mjs
```
