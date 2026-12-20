# Anish Ranjan · Portfolio

Personal portfolio for Anish Ranjan, full-stack engineer (React, Next.js, Node.js, TypeScript).

A single self-contained page: hand-written HTML, CSS and vanilla JavaScript, with two Three.js (r128) scenes:

- **Delivery network globe** in the hero: packets travel between nodes, some fail and retry, modelled on [EventRelay](https://github.com/ARDEV04/eventrelay).
- **Stack layers** in the tech-stack section: a request passes down through each layer and back; hovering a skill row lifts its layer.
- 3D pointer tilt on project cards.

Scenes only render while on screen, respect `prefers-reduced-motion`, and fall back to a flat layout without WebGL.

## Run locally

No build step. Open `index.html`, or serve the folder:

```bash
npx serve .
```

## Deploy

Any static host works: GitHub Pages (Settings → Pages → this branch, root), Vercel or Netlify (no build command, output directory `.`).
