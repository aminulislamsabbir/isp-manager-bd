
## ISP Manager BD — Landing Page Plan

A single-page, mobile-responsive marketing site for a Bangladesh-focused ISP management SaaS. Mixed Bangla/English copy, Hind Siliguri + Sora fonts, navy/gold/blue/green palette on light background. All visuals built with CSS + emoji (no images).

### Design system setup
- Add Google Fonts: Hind Siliguri (Bangla) + Sora (English/numbers) via `index.html`.
- Define HSL design tokens in `index.css`:
  - `--navy 213 71% 16%` (#0B2545), `--gold 36 90% 51%` (#F39C12), `--brand-blue 204 62% 47%` (#2E86C1), `--success 142 69% 32%` (#1A8A4A), `--bg 210 40% 98%` (#F8FAFC), dark surface `#0F172A`.
  - Map to semantic tokens: `primary` (navy), `accent` (gold), `success`, `info`.
- Tailwind config: extend `colors` with semantic tokens, add `fontFamily.bangla` (Hind Siliguri) and `fontFamily.sora`, add keyframes (`float`, `pulse-dot`, `slide-in-right`, `fade-up`) and matching animations.
- Utility class `.num` → applies Sora; `body` defaults to Hind Siliguri so Bangla looks native.
- Smooth scroll via `html { scroll-behavior: smooth }`.

### Page structure (`src/pages/Index.tsx`)
Composed of small section components in `src/components/landing/`:

1. **Navbar** — fixed, navy/90 + backdrop blur, logo "ISP **Manager** BD" (gold middle word), 4 anchor links (সমস্যা/সমাধান/কীভাবে/মূল্য), gold "Free Trial" CTA. Mobile: shadcn `Sheet` hamburger.
2. **Hero** — split grid (1 col mobile, 2 col lg). Left: green pulsing-dot badge, H1 with selective gold spans, subtext, two CTAs. Right: floating dashboard mock — 4 stat cards (Sora numbers), mini table with Paid/Unpaid badges, absolute-positioned green SMS toast (slide-in-right). Background: navy gradient + radial glow.
3. **Trust Bar** — light strip, 5 emoji+label items, wraps on mobile.
4. **Problem** — dark `#0F172A` section, red "😤 সমস্যা" label, H2, 2×2 grid of dark cards with hover lift, red-tinted closing banner.
5. **Solution** — light bg, 2-col layout. Left: 5 white feature cards with hover blue border + translateX. Right: navy box with 4 numbered gold-circle steps connected vertically, green SMS preview at bottom.
6. **How It Works** — white, centered 3-step row with horizontal connector line (hidden on mobile), navy number circles + emoji + title + description.
7. **Social Proof** — navy bg, 4 stat tiles (Sora), 3 glass-style testimonial cards (stars, quote, avatar initials, name, ISP), trust badges row.
8. **Pricing** — 3 cards (Starter/Pro/Business). Pro card: scaled up, blue border, shadow, "POPULAR" gold badge. Feature lists with green ✓ / gray ✗. Footer note about 14-day trial.
9. **Final CTA** — navy gradient, H2, two buttons, 4 urgency chips.
10. **Footer** — very dark, logo, nav links, copyright, "বাংলাদেশে তৈরি 🇧🇩".

### Interactions & animations
- `useScrollReveal` hook (Intersection Observer) → toggles `animate-fade-up` on cards/sections as they enter viewport.
- Hero dashboard mock: `animate-float` (gentle Y translate loop).
- SMS toast: `animate-slide-in-right` on mount + delayed re-trigger.
- Pulsing green dot: custom keyframe.
- Feature cards: `hover:translate-x-1 hover:border-blue` transition.
- Pro pricing card: `lg:scale-105`.
- Nav anchor links use native smooth scroll to section `id`s (`#problem`, `#solution`, `#how`, `#pricing`).

### Responsive
- Mobile-first; hero stacks, dashboard mock shrinks but stays legible; trust bar wraps to grid-cols-2; problem grid 1 col on mobile; pricing stacks; nav collapses into Sheet drawer.

### Deliverables
- New: `src/components/landing/{Navbar,Hero,TrustBar,Problem,Solution,HowItWorks,SocialProof,Pricing,FinalCTA,Footer}.tsx`, `src/components/landing/DashboardMock.tsx`, `src/hooks/use-scroll-reveal.ts`.
- Updated: `index.html` (fonts), `src/index.css` (tokens + base font), `tailwind.config.ts` (colors, fonts, keyframes), `src/pages/Index.tsx` (compose sections).
