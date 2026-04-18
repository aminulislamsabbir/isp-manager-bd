
Two tasks. Both clear specs. Concise plan.

## Task 1: Redesign `/dashboard/complaints` page

**File:** `src/pages/Complaints.tsx` (full rewrite of UI, keep all data/logic)

Changes:
- Background: light gray `#F1F5F9` instead of dark navy
- Container: `max-w-[900px]` centered, `p-6`
- Header: outline back button + bold navy title "অভিযোগ Inbox" + subtitle "সব গ্রাহকের অভিযোগ এখানে আসে"; right side red badge "🔴 X টি Open"
- Filter tabs: pill-style in white card container (replace current shadcn Tabs styling) — সব / নতুন / চলমান / সমাধান হয়েছে; active = navy bg white text, inactive = white bg gray text, rounded-full
- Ticket cards: white bg, border `#E2E8F0`, rounded-xl, hover shadow
  - Top row: issue type colored pill + ticket # outline badge + status badge with colored dot + phone link (right)
  - Middle: customer name (bold w/ 👤), timestamp (gray w/ 🕐), description (gray, line-clamp-2)
  - Bottom: action buttons based on current status
    - "সমাধান হয়েছে" → navy filled
    - "চলমান করুন" → outline
    - "নতুন এ ফেরান" → ghost gray
- Issue type badge color map (helper function):
  - Internet নেই → red `#FEE2E2`/`#991B1B`
  - Bill সংক্রান্ত → yellow `#FEF9C3`/`#854D0E`
  - Slow Speed → blue `#DBEAFE`/`#1E40AF`
  - Router সমস্যা → purple `#EDE9FE`/`#5B21B6`
  - Other → gray `#F3F4F6`/`#374151`
- Status badge with colored dot:
  - নতুন → orange `#EA580C`
  - চলমান → blue `#2563EB`
  - সমাধান হয়েছে → green `#16A34A`
- Empty state: 📭 (80px) + "এখনো কোনো অভিযোগ নেই" + helper text
- Keep optimistic updates, realtime subscription, filter logic, image preview

## Task 2: Printable A4 poster QR download

**Library:** install `html2canvas`

**File:** `src/components/dashboard/ComplaintLinkCard.tsx`

Changes:
- Replace current `downloadQR()` (canvas → PNG of just QR) with poster generator
- Add hidden A4-sized poster div (`794 x 1123px`, absolutely positioned off-screen `-left-[9999px]`) rendered with React, containing:
  - Top banner (navy, 80px): white text business name centered with ⚡ icon
  - Heading: "ইন্টারনেট সমস্যা হলে এখানে জানান" (bold, 28px, navy)
  - QR (250x250) with 8px navy border, 12px padding, rounded
  - Instructions block: "📱 QR Code scan করুন / অথবা এই লিংকে যান:" + URL
  - Steps: ① QR scan ② সমস্যার ধরন ③ নাম ও ফোন ④ Submit + "আমরা দ্রুত সমাধান করবো ✅"
  - Helpline phone (optional input — add small input field in card so owner can set helpline; if blank, hide that line)
  - Bottom strip (gold, 50px): "Powered by ISP Manager BD" navy text
- Padding 40px sides, font Hind Siliguri (already loaded globally)
- On "QR ডাউনলোড" click:
  1. Show toast "ডাউনলোড হচ্ছে..."
  2. `html2canvas(posterRef.current, { scale: 2, backgroundColor: '#fff' })` → PNG
  3. Trigger download as `${slug}-complaint-poster.png`
- Keep existing "লিংক কপি" button as-is
- Helpline phone: add a small input field above the download buttons; store locally in component state for now (no DB persistence — keeps scope tight). If user wants persistence later we add an `isp_settings.helpline_phone` column.

**No DB changes. No routing changes. Public form untouched.**
