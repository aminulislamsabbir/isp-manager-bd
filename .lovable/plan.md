

## কেন PWA ঠিকমতো কাজ করছে না

আপনার PWA setup-এ ৩টা আলাদা সমস্যা একসাথে হচ্ছে — সেজন্য install prompt আসছে না, অথবা আসলেও app properly install/update হচ্ছে না।

### সমস্যা ১ — Lovable preview-তে PWA কাজ করেই না (by design)

আপনি এখন দেখছেন `id-preview--...lovableproject.com` URL-এ, যা একটা iframe-এর ভিতরে চলে। `src/main.tsx`-এ আমরা explicitly preview/iframe-এ service worker **unregister** করে দিচ্ছি (lines 18-22)। এটা ঠিক আছে — না করলে preview-তে stale cache-এর কারণে আপনার code update দেখাই যেত না।

মানে: **preview-তে PWA test করা যাবে না।** শুধু published URL (`isp-manager-bd.lovable.app`) বা custom domain-এ test করতে হবে।

### সমস্যা ২ — Service worker registration code-ই নেই

`vite-plugin-pwa` `registerType: "autoUpdate"` দিয়ে SW file generate করে, কিন্তু ব্রাউজারে register করার জন্য entry file-এ এই import দরকার:

```ts
import { registerSW } from 'virtual:pwa-register'
registerSW({ immediate: true })
```

আপনার `main.tsx`-এ এটা **নাই**। তাই production build-এও SW automatically register হচ্ছে না → install prompt আসছে না, offline support নেই, "অ্যাপ ইনস্টল করুন" button কখনো show হয় না (কারণ `beforeinstallprompt` event fire হয় না)।

### সমস্যা ৩ — Production-এও iframe guard আটকাচ্ছে কিনা check দরকার

Current guard: `isPreviewHost || isInIframe`. `isInIframe` cross-origin context-এ true হয়ে যায়। Published `isp-manager-bd.lovable.app` সরাসরি browser tab-এ খুললে problem নেই, কিন্তু কোথাও embed হলে SW আবার unregister হবে — এটা intended behavior।

---

## Fix Plan (একটাই file change)

`src/main.tsx`:

1. PWA register helper add করব production + non-iframe + non-preview-host হলে:
   ```ts
   if (!isPreviewHost && !isInIframe && import.meta.env.PROD) {
     const { registerSW } = await import('virtual:pwa-register');
     registerSW({ immediate: true });
   }
   ```
2. বাকি unregister logic preview/iframe-এর জন্য রেখে দেব (stale cache prevention)।

`vite.config.ts`-এ কোনো change লাগবে না — manifest, icons, workbox সব ঠিক আছে।

## Verify করার নিয়ম (preview-তে না, published-এ)

1. উপরে ডানে **Publish → Update** ক্লিক করুন।
2. নতুন tab-এ `https://isp-manager-bd.lovable.app` খুলুন (preview নয়)।
3. Chrome DevTools → Application → Service Workers → registered SW দেখা যাবে।
4. Address bar-এ install icon আসবে, navbar-এ "অ্যাপ ইনস্টল করুন" button visible হবে।
5. Mobile-এ Chrome menu → "Add to Home screen" / "Install app" option আসবে।

## Scope

- শুধু `src/main.tsx` modify
- Dashboard / SuperAdmin / Auth / DB কিছু touch হবে না

