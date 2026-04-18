
Pricing card buttons এ কোনো link/onClick নেই — তাই click করলে কিছু হয় না। Hero এর CTA গুলোও `#pricing`/`#how` এ scroll করে, signup এ যায় না।

## Fix Plan

### 1. `Pricing.tsx` — CTA buttons কে signup এ link করব
- Plan type এ `ctaHref` field add করব
- STARTER → `/signup`
- PRO → `/signup`
- BUSINESS → `/signup` (পরে চাইলে contact এ পরিবর্তন করা যাবে)
- Button কে `asChild` দিয়ে React Router `<Link to={...}>` এ wrap করব

### 2. `Hero.tsx` — Primary CTA "১৪ দিন ফ্রি শুরু করুন" → `/signup` এ পাঠাব
- "কীভাবে কাজ করে দেখুন" secondary button টা `#how` anchor থাকবে (same page scroll)

### 3. `FinalCTA.tsx` — Primary CTA → `/signup`, secondary → `/login`
- বর্তমানে `#pricing` / `#how` এ যাচ্ছে, এটা update করব

### Files
- Updated: `src/components/landing/Pricing.tsx`, `src/components/landing/Hero.tsx`, `src/components/landing/FinalCTA.tsx`
- All use `Link` from `react-router-dom` with `Button asChild` pattern
