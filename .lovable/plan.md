
User mobile installable web app চাচ্ছে (PWA) — Capacitor পরে। Lovable preview iframe এ SW issues আছে, তাই production-only setup করব এবং user কে clearly বলব preview তে install prompt কাজ করবে না, শুধু published URL এ কাজ করবে।

## PWA Setup Plan

### 1. Dependencies
- Install `vite-plugin-pwa` (dev dependency)

### 2. Vite config (`vite.config.ts`)
- VitePWA plugin add করব:
  - `registerType: "autoUpdate"`
  - `devOptions: { enabled: false }` — preview তে SW off
  - `workbox.navigateFallbackDenylist: [/^\/~oauth/]`
  - Manifest:
    - `name`: "ISP Manager BD"
    - `short_name`: "ISP Manager"
    - `description`: Bangla tagline
    - `theme_color`: `#0B2545` (navy)
    - `background_color`: `#ffffff`
    - `display: "standalone"`
    - `start_url: "/"`, `scope: "/"`
    - `lang: "bn"`
    - `icons`: 192, 512, maskable 512 → `/icon-192.png`, `/icon-512.png`, `/icon-512-maskable.png`

### 3. Icons (`public/`)
- Generate 3 PNG icons via script (navy bg + gold "IM" text):
  - `public/icon-192.png` (192x192)
  - `public/icon-512.png` (512x512)
  - `public/icon-512-maskable.png` (512x512, safe-zone padding)
- Use ImageMagick (via nix) to generate from SVG

### 4. Entry point (`src/main.tsx`)
- Add iframe + preview host guard: unregister any existing SW when in `id-preview--*` / `lovableproject.com` / iframe
- Production builds auto-register via `virtual:pwa-register/react` (handled by plugin's `registerType: autoUpdate`)

### 5. `index.html` updates
- `<meta name="theme-color" content="#0B2545">`
- `<link rel="apple-touch-icon" href="/icon-192.png">`
- `<meta name="apple-mobile-web-app-capable" content="yes">`
- `<meta name="apple-mobile-web-app-status-bar-style" content="default">`
- `<meta name="apple-mobile-web-app-title" content="ISP Manager">`

### 6. Install prompt UX (optional, lightweight)
- New component `src/components/InstallPWAButton.tsx`:
  - Listens for `beforeinstallprompt` event, stores deferred prompt
  - Shows a small "অ্যাপ ইনস্টল করুন" button (gold) only when prompt available
  - On click → `prompt.prompt()`
- Mount in `Navbar.tsx` (desktop + mobile sheet) — only renders if installable

### Files
- New: `public/icon-192.png`, `public/icon-512.png`, `public/icon-512-maskable.png`, `src/components/InstallPWAButton.tsx`
- Updated: `vite.config.ts`, `src/main.tsx`, `index.html`, `src/components/landing/Navbar.tsx`, `package.json`

### ⚠️ Important note for user
PWA features (install prompt, offline, home screen icon) **শুধু published URL এ কাজ করবে** (`https://isp-manager-bd.lovable.app`), Lovable editor preview তে কাজ করবে না। Implement করার পর Publish/Update click করতে হবে এবং mobile browser এ published link খুলে install করতে হবে।
