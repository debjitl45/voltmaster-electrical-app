# Breaker pictures

`scene.js` builds each breaker as a 3D model with three.js. `shoot.mjs` renders them in Chrome and saves transparent WebP files. The app uses the results in `src/assets/breakers`.

These packages are not part of the app, so install them in a separate folder: `three@0.170`, `esbuild` and `puppeteer-core`.

```bash
esbuild scene.js --bundle --format=iife --outfile=scene.bundle.js
node shoot.mjs scene.bundle.js out chrome-profile 240 mcb elcb mccb mpcb vcb sf6 panel
```

`out` must exist first. `out/pts.json` then holds the position of each part, in percent, for the numbers on the pictures.
