# Résumé page picture

The résumé card and the profile card show the PDF's page as a picture,
`public/images/resume/omprakash-sahani-resume.webp`, because many browsers (most phones among them) can't show
a PDF inside a page. Clicking the picture opens the PDF.

After replacing `public/documents/omprakash-sahani-resume.pdf`, `npm test` fails until the picture is made again:

```sh
npm i --no-save playwright pdfjs-dist@4
npx playwright install chromium
node tools/resume-image/render.mjs
```

Then copy the printed `pdfSha256` (and the size, if it changed) into `resumePage` in `src/data/resume.ts`, and
update the résumé text in the same file to match the new PDF.
