# Volumix website

The independent marketing site for Anant Raj's Android volume manager. It lives in this directory and requires no Flutter build, backend, credentials, analytics, or audio files.

## Run locally

Use Node.js 24 and npm.

    cd website
    npm ci
    npm run dev
    npm run typecheck
    npm run lint
    npm test
    npm run build
    npm run preview

For browser tests, use `npx playwright install chromium` (or set `CHROMIUM_PATH` to an installed Chromium executable), then run `npm run test:browser`.

## Change the website

- `src/App.tsx`: page sections, navigation, download buttons and shared demo.
- `src/site.ts`: repository links, FAQ, install and permission copy.
- `src/Mixer.tsx` and `src/mixerModel.ts`: demo controls, levels and preset mapping. The demo never changes device settings. Its custom preset lasts until reload. The notification step counts are examples; Android queries the actual device.
- `src/Gallery.tsx`: source-based illustrations. To replace one, add a real screenshot as a compressed WebP to `public/assets`, add its dimensions and descriptive alt text, and replace that slide’s illustrated markup. Update the label to distinguish screenshots from illustrations.
- `src/style.css`: colour tokens, spacing and responsive layouts.
- `src/release.ts`: GitHub stable release endpoint and immediate fallback. Only trusted stable APK URLs from the exact repository are accepted. Split, debug and unstable builds are rejected; a universal file wins when available. A validated response is cached for 12 hours; timeouts, invalid data and rate limits retain the fallback. After changing the fallback, run `npm run qr` to regenerate its QR. New release URLs get matching QR codes at runtime.
- `scripts/metadata.mjs`: canonical, social metadata, robots and sitemap for a verified production origin.
- `scripts/prerender.mjs`: writes the React page into static HTML; interactive controls hydrate on load.

## Deploy on Vercel

Import `Anantraj24/Volumix`, choose Vite and set Root Directory to `website` (not Flutter's `web`). Set Install Command to `npm ci`, Build Command to `npm run build`, Output Directory to `dist` and Node.js to 24.x. Verify a preview from the feature branch. In Production only, set `SITE_URL` to the actual public HTTPS origin and redeploy. Preview and local builds are intentionally not indexable.

If a build cannot find Vite, check the working directory and Node setting first. If download metadata is stale, inspect the latest release asset in GitHub and the browser cache; the APK does not live in the site. If the preview asks for login, check the existing Vercel protection and use authorised preview access instead of disabling it globally.

## Assets and licensing

The Volumix icon is copied and compressed from the Android project (Anant Raj). Interface illustrations and the social composition are created for this site; there are no fabricated device screenshots. Lucide icons use the ISC license. The source repository is described on GitHub; this website does not add a separate asset sublicense or use any commercial audio.
