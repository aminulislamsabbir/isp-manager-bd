
User wants a complete dashboard redesign. Plan is clear from the spec. Let me outline concise execution.

## Dashboard Redesign Plan

### Files to modify
1. **`src/pages/Dashboard.tsx`** — Complete rewrite with new layout
2. **`src/components/dashboard/ComplaintLinkCard.tsx`** — Restyle to match new design (white card, icon header, divider, buttons layout, info note box)
3. **New: `src/components/dashboard/StatusBanner.tsx`** — Phase 1 gradient banner with stats pills
4. **New: `src/components/dashboard/RecentComplaints.tsx`** — Right-column recent tickets list with empty state
5. **New: `src/components/dashboard/ComingSoonCards.tsx`** — 3 dashed cards for Phase 2/3 features

### Layout structure
```
[Navbar — keep, polish]
[Light gray bg, max-w-1100, p-6]
  ├─ Header row: title + subtitle | bangla date
  ├─ Phase 1 gradient banner (navy→blue, gold badge, 2 stat pills)
  ├─ Grid 55/45:
  │   ├─ Left: ComplaintLinkCard (restyled)
  │   └─ Right: RecentComplaints
  └─ "পরবর্তী ফিচারসমূহ" → 3 ComingSoon cards
```

### Data fetching (in Dashboard.tsx)
Single effect after slug load:
- `complaints` count where `isp_owner_id = user.id` → total
- Same with `created_at >= today` → today's new
- Same ordered desc, limit 5 → recent list
- Open count = status in ('new','in_progress')

Pass as props to banner + recent list. Pass `slug` up from ComplaintLinkCard via callback so dashboard knows when to refetch (not critical — initial load is enough).

### ComplaintLinkCard restyle (keep all logic)
- White card, rounded-2xl, border, shadow-sm
- Header: blue circle with Link2 icon + title + subtitle
- Inputs unchanged logic, restyled labels
- Navy full-width "আপডেট করুন" button
- Divider
- Shareable link row + copy/share icon buttons
- Centered QR (160px white box)
- Two action buttons row: outline download + filled navy copy
- Bottom info box: light gray rounded with 💡 tip text

### RecentComplaints component
- White card matching left card style
- Header: orange circle 🎫 icon + title + red "Open: X" badge
- Empty state: centered 📭 + Bangla text
- Otherwise: list of 5 rows with phone, category icon+text, status badge, relative time (Bangla "X ঘণ্টা আগে" using simple helper)
- Footer link button → `/dashboard/complaints`

### ComingSoonCards
- 3-column grid (md), each: dashed border, opacity-70 white bg, 48px emoji, title, desc, phase pill bottom, "শীঘ্রই আসছে 🔒" top-right badge

### Bangla date helper
Inline: `new Intl.DateTimeFormat('bn-BD', {dateStyle:'long'}).format(new Date())`

### Bangla relative time helper
Small util: minutes/hours/days ago in Bangla with Bangla numerals.

### Color tokens
Use direct hex from spec where needed (#0B2545 navy, #F39C12 gold, #2E86C1 blue, #F1F5F9 bg) since they match existing brand.

No DB changes. No routing changes. Public form untouched.
