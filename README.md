# Anish Ranjan · Portfolio

Personal portfolio for Anish Ranjan, full-stack engineer (React, Next.js, Node.js, TypeScript).

A page that builds itself: a team of cursors draws, types and counts every element into place as you scroll, and takes it apart again as you scroll back.

- `?film` in the address, or the F key, scrolls through the page on its own.
- "Show all" in the bottom bar skips the animation. Reduced-motion settings turn it off.

Hand-written HTML, CSS and vanilla JavaScript in `index.html`, plus the cut-out photo `me.webp` and the line figure (`retry-gate.js`, drawn with the [Hairline](https://github.com/lucasmarkes) engine in `hairline-kernel.js`). Fonts come from Google Fonts.

## Run locally

No build step. Open `index.html`, or serve the folder:

```bash
npx serve .
```

## Deploy

Any static host works. Publish `index.html`, `me.webp`, `hairline-kernel.js` and `retry-gate.js`; `vercel.json` already does this.
