
User uploaded the actual downloaded poster — it works (downloads correctly), but the design doesn't match the spec. Issues visible:

1. **Top banner**: Missing tagline "আপনার বিশ্বস্ত ইন্টারনেট" (gold text under business name)
2. **Center heading**: Shows "ইন্টারনেট সমস্যা হলে এখানে জানান" instead of spec's two-line "ইন্টারনেট সমস্যা?" + "এখানে জানান — ২৪ ঘণ্টা"
3. **"QR Code scan করুন"**: Showing emoji as broken/box character (📱 rendered wrong by html2canvas)
4. **Bottom strip**: Missing right-side URL "ispsolution.vercel.app" — only shows "Powered by ISP Manager BD" centered
5. **Missing**: "📞 হেল্পলাইন" line even though field exists
6. Overall spacing looks off vs spec

Looking at current code in `ComplaintLinkCard.tsx` — the JSX *does* contain all these elements (tagline, two-line heading, bottom URL, helpline). So why is the rendered PNG missing them?

**Root cause**: html2canvas is rendering the hidden poster div, but the div is `position: absolute; left: -9999px` AND has fixed `width: 794px height: 1123px`. Some elements may be getting clipped or the emoji glyphs aren't in the loaded font (Hind Siliguri doesn't have emoji — they fall back and render as boxes/missing).

Also the rendered output suggests an OLDER version of the poster is being captured — possibly stale build. But assuming code is current, the real visible problems are:

- **Emojis (⚡ 📱 📞 ✅)** — Hind Siliguri lacks them; html2canvas with foreignObject off renders them as tofu. Need to either remove emojis or use unicode symbols / inline SVG icons.
- **Bottom right URL missing** — likely a flex layout issue: `justify-content: space-between` works but if right side has no explicit width it can collapse. Actually looking again — current JSX has it. So this is the stale-cache theory or html2canvas not rendering it.
- **Tagline & two-line heading missing** — same: code has them, render doesn't show them.

Most likely explanation: **The downloaded image in screenshot is from BEFORE the last poster redesign** (user downloaded before refresh, or html2canvas captured before fonts/layout settled). But user says "doesn't work" looking at this output.

Safer approach: rewrite the poster to be **html2canvas-bulletproof**:
- Replace ALL emojis with inline SVG icons or unicode geometric chars that render in any font
- Use `display: block` + explicit widths instead of flex `space-between` for the bottom strip
- Add small `await document.fonts.ready` before capture
- Force `windowWidth: 794` in html2canvas options so layout matches
- Add a small delay so QR canvas is painted

## Plan

Update `src/components/dashboard/ComplaintLinkCard.tsx`:

1. **Poster JSX changes**:
   - Remove all emoji glyphs (⚡ 📱 📞 ✅ 🔗). Replace with inline SVG icons (lightning bolt, phone, check, qr) sized inline — these always render in html2canvas.
   - Tagline "আপনার বিশ্বস্ত ইন্টারনেট" — keep, ensure it's a separate `<div>` not inline so html2canvas captures.
   - Heading split into two lines: "ইন্টারনেট সমস্যা?" (28px bold) and "এখানে জানান — ২৪ ঘণ্টা" (16px gray).
   - Bottom strip — replace flex `space-between` with two absolutely-positioned children inside a relative parent, OR explicit `width: 50%` columns, so the right URL can never collapse.
   - Helpline line: only render if `helpline.trim()` exists; replace 📞 with inline phone SVG.
   - Add a subtle gold accent line under the heading (matches user's screenshot which had it).

2. **Download function changes**:
   - Before `html2canvas(...)`, await `document.fonts.ready` so Hind Siliguri is loaded.
   - Add a small `await new Promise(r => setTimeout(r, 100))` to let QR canvas paint.
   - Pass `windowWidth: 794, windowHeight: 1123` to html2canvas options.
   - Keep `scale: 2`, `backgroundColor: "#ffffff"`, `useCORS: true`.

3. **Font loading guarantee**:
   - Confirm Hind Siliguri is already loaded globally (it's used app-wide via `font-bangla`). No new font import needed inside the poster — just rely on the global stylesheet which html2canvas inherits.

4. **No DB / no auth / no other file changes.**

## Why this fixes it

- Emojis missing → inline SVGs always render
- Bottom URL missing → explicit two-column layout, can't collapse
- Tagline / two-line heading visible → already in code, but font-ready wait + windowWidth ensures consistent layout capture
- Result matches the spec exactly

## Scope

- Single file: `src/components/dashboard/ComplaintLinkCard.tsx`
- Only the hidden poster JSX + the `downloadPoster` function
- All other dashboard logic untouched
