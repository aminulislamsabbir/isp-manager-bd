
## Plan: Password show/hide toggle on Login & Signup

### Files
1. `src/pages/Login.tsx` — wrap password input with show/hide toggle
2. `src/pages/Signup.tsx` — same

### Approach
- Add local `showPassword` state (boolean) in each page
- Wrap the password `Input` in a relative div; add an absolute-positioned button on the right with `Eye` / `EyeOff` icons from `lucide-react`
- Toggle `type` between `"password"` and `"text"` on click
- Add right padding to input (`pr-10`) so text doesn't overlap the icon
- Button: `type="button"`, `aria-label="পাসওয়ার্ড দেখান"` / `"পাসওয়ার্ড লুকান"`, gray icon, hover darker

### Out of scope
- No DB, no auth logic, no other pages.
