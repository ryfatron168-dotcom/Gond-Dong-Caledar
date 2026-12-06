# ប្រតិទិនដុងហ្គុង (Dong Gong Calendar)

Offline-first Khmer calendar application. The solar/lunar date and sexagenary day-cycle calculations are client-side; Dong Gong readings are loaded from the bundled master JSON and cached in IndexedDB. Saved dates and their optional notes are also stored locally in the browser's IndexedDB database (`dong-gong-calendar`), so they remain available offline on that device.

## Bundled local assets

The authoritative **144-record** dataset is bundled at:

`public/data/dong_gong_master_v4.json`

The app validates its record count, unique IDs, and unique lunar-month/day-branch pairs before caching it. It deliberately does not fabricate auspicious readings. Battambang regular and bold WOFF2 files are bundled in `public/fonts/` as `Battambang-Regular.woff2` and `Battambang-Bold.woff2`.

See [INSTALL.md](./INSTALL.md) for Windows setup, production/offline testing, and installation instructions for Desktop, Android, and iOS.

To create editable Figma frames from the current calendar view, use **នាំចេញសម្រាប់ Figma** in the app and follow the local plugin steps in [figma-export/README.md](./figma-export/README.md).

## Install and run

For a one-command Windows setup that installs dependencies, tests and builds the app, then starts the production preview, run `.\install.ps1`. See [INSTALL.md](./INSTALL.md) for installation details.

```powershell
npm install
npm run icons
npm run dev
```

Open the local Vite URL shown in the terminal. The PWA service worker is enabled in development (`vite-plugin-pwa` development mode is opt-in only, so offline behavior should be verified against a production preview).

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
