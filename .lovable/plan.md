
User এর shareable link হচ্ছে preview URL (`9ce2d23c-...lovableproject.com/c/sabbirnet`) যা Lovable workspace login চায় কারণ project এখনো **published না** অথবা **published কিন্তু private**।

## সমস্যা
- Preview URL (`*.lovableproject.com`) সবসময় Lovable login দাবি করে — এটা শুধু editor এর জন্য
- Public access এর জন্য **published URL** (`isp-manager-bd.lovable.app`) লাগবে
- Project published আছে কিনা / public visibility আছে কিনা সেটা check করতে হবে

## Fix Plan

### 1. Publish visibility check + public করা
- `publish_settings--get_publish_settings` দিয়ে current state দেখব
- যদি private থাকে → `publish_settings--update_visibility` দিয়ে `public` করব
- যদি publish না করা থাকে → user কে বলতে হবে top-right "Publish" button click করতে

### 2. `ComplaintLinkCard.tsx` update — published URL ব্যবহার করব
বর্তমানে `window.location.origin` ব্যবহার হচ্ছে যা preview হলে preview URL দেয়। এটা change করব:
- Production published domain hardcode/detect করব: `https://isp-manager-bd.lovable.app`
- Logic: যদি current host `lovableproject.com` বা `id-preview` হয় → published URL ব্যবহার করব, নাহলে current origin
- এতে owner সবসময় public link পাবে যা কেউ login ছাড়া খুলতে পারবে

### 3. QR code ও same public URL দিয়ে generate হবে (auto fix)

### Files
- Updated: `src/components/dashboard/ComplaintLinkCard.tsx`
- Settings: visibility → public (যদি দরকার হয়)

### User কে জানাব
- Published URL এ link কাজ করবে: `https://isp-manager-bd.lovable.app/c/sabbirnet`
- Latest changes দেখতে "Publish" → "Update" click করতে হবে
