# ប្រតិទិនដុងហ្គុង (Dong Gong Calendar)

Offline-first Khmer calendar application. The solar/lunar date and sexagenary day-cycle calculations are client-side; Dong Gong readings are loaded from the bundled master JSON and refreshed in IndexedDB whenever the app can reach the server. The latest loaded records remain available offline. Saved dates and their optional notes are also stored locally in the browser's IndexedDB database (`dong-gong-calendar`), so they remain available offline on that device.

## Bundled local assets

The authoritative **144-record** dataset is bundled at:

`public/data/dong_gong_master_v6.json`

The app validates its record count, unique IDs, and unique lunar-month/day-branch pairs before caching it. Per-element scores absent from the source remain unavailable; the app does not infer or fabricate readings. Battambang regular and bold WOFF2 files are bundled in `public/fonts/` as `Battambang-Regular.woff2` and `Battambang-Bold.woff2`.

See [INSTALL.md](./INSTALL.md) for Windows setup, production/offline testing, and installation instructions for Desktop, Android, and iOS.

The local Figma importer can create editable frames from a compatible JSON snapshot. The app does not currently provide a snapshot download button; see [figma-export/README.md](./figma-export/README.md) for plugin details.

## Install and run

For a one-command Windows setup that installs dependencies, tests and builds the app, then starts the production preview, run `.\install.ps1`. See [INSTALL.md](./INSTALL.md) for installation details.

```powershell
npm install
npm run icons
npm run dev
```

Open the local Vite URL shown in the terminal. The PWA service worker is enabled in development (`vite-plugin-pwa` development mode is opt-in only, so offline behavior should be verified against a production preview).

## Install on another localhost port

Build the production app, then start the preview server on a port such as `4174`:

```powershell
npm run build
npm run preview -- --host 127.0.0.1 --port 1122 --strictPort
```

Keep the terminal running and open `http://localhost:1122` in Chrome or Edge. Use the browser's **Install app** icon or menu to install it. `--strictPort` makes the server report an error if that port is already in use; choose another port if needed.

Each port is a separate browser origin, so installed copies on different ports have separate saved dates, notes, and settings.

## Host on GitHub Pages

The included `.github/workflows/deploy.yml` builds and deploys the app to GitHub Pages whenever code is pushed to `main`. For free hosting, use a public GitHub repository; Pages access for private repositories depends on your GitHub plan.

1. Push this project to a GitHub repository on the `main` branch.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Open the **Actions** tab and wait for **Deploy to GitHub Pages** to finish. Open the published URL shown by the workflow.

The workflow sets Vite's base path to the repository name, so project sites (for example, `https://USERNAME.github.io/REPOSITORY/`) load their assets correctly. Saved dates and notes stay in each visitor's browser; they are not stored by GitHub Pages.

## Build and verify offline

```powershell
npm test
npm run build
npm run preview
```

Visit the preview URL once while online, wait for the service worker to install, and reload. In browser DevTools, enable **Application → Service Workers → Offline** (or disconnect networking), then reload and check navigation, calendar interactions, fonts, and cached master data. IndexedDB is available under **Application → Storage → IndexedDB → dong-gong-calendar** (`savedDates` contains saved dates and notes). For an installable app, serve the preview over localhost or HTTPS.

## Bundle locally hosted Khmer fonts

The dependency is `@fontsource/battambang`. After `npm install`, run:

```powershell
New-Item -ItemType Directory -Force public\fonts | Out-Null
Copy-Item node_modules\@fontsource\battambang\files\battambang-khmer-400-normal.woff2 public\fonts\Battambang-Regular.woff2
Copy-Item node_modules\@fontsource\battambang\files\battambang-khmer-700-normal.woff2 public\fonts\Battambang-Bold.woff2
```

Fonts are served from the app itself; they are not requested from a CDN.
