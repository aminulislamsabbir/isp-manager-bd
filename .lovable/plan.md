
User এর roadmap approve, এখন simple version: শুধু একটা public link, কোনো OTP/SMS না। আমি Phase 1 focused একটা concise roadmap দিচ্ছি — owner dashboard থেকে link generate, গ্রাহক link এ ঢুকে form fill করবে, owner দেখবে।

## গ্রাহক Complaint System — Roadmap (Simple Version)

### 🎯 মূল ধারণা
- ISP owner একটা **unique link** পাবে (যেমন `isp-manager-bd.lovable.app/c/dhaka-net`)
- গ্রাহক link এ ঢুকবে → form fill করবে → submit
- **কোনো login/OTP/SMS verify নেই** — সম্পূর্ণ public
- Owner dashboard এ সব complaint দেখবে real-time

---

### Phase 1 — Setup (Backend)
**Database:**
- `isp_settings` table: owner এর slug + business name (owner dashboard থেকে একবার set করবে)
- `complaints` table: ticket_number, customer_name, phone, category, description, image_url, status, isp_owner_id, created_at

**Security:**
- Public INSERT allowed (গ্রাহক login ছাড়া submit করতে পারবে)
- SELECT only by owner (RLS দিয়ে)
- Storage bucket: `complaint-images` (optional ছবি upload)

---

### Phase 2 — Owner Side: Link Generate
- Dashboard এ "Complaint Link" section
- Owner একবার slug set করবে (যেমন `dhaka-net`)
- পাবে shareable link + **QR code** (download করে sticker/bill এ লাগাতে পারবে)
- Copy button + WhatsApp/Facebook share button

---

### Phase 3 — Customer Side: Public Form
**Route:** `/c/:slug` (যেমন `/c/dhaka-net`)

**Form fields (minimal):**
- নাম
- মোবাইল নম্বর (শুধু contact, verify না)
- সমস্যার ধরন (dropdown):
  - Internet নেই
  - Slow speed
  - Cable problem
  - Bill সংক্রান্ত
  - অন্যান্য
- বিস্তারিত (textarea)
- ছবি (optional)

Submit → **Ticket number** show (যেমন `#DN-1042`) + "ধন্যবাদ, আমরা শীঘ্রই যোগাযোগ করব"

---

### Phase 4 — Owner Inbox
**Route:** `/dashboard/complaints`
- সব complaint card view তে
- Filter: নতুন / চলমান / সমাধান হয়েছে
- প্রতিটা card এ: নাম, মোবাইল (tap-to-call), সমস্যা, সময়, ছবি
- Click → detail → status change (নতুন → চলমান → সমাধান)
- **Realtime:** নতুন complaint এলে toast notification + badge count

---

### Phase 5 — Optional Tracking (পরে)
- `/track/:ticketNumber` — গ্রাহক ticket number দিয়ে status দেখতে পারবে
- কোনো login লাগবে না, শুধু ticket number জানলেই হবে

---

### 📍 Implementation Order
1. **Phase 1 + 2 + 3 একসাথে** = MVP (গ্রাহক complaint জানাতে পারবে, owner দেখতে পারবে)
2. Phase 4 polish (realtime + filter)
3. Phase 5 tracking (চাইলে পরে)

বলো কোনটা implement করব — পুরো MVP (Phase 1-4) একসাথে, নাকি ধাপে ধাপে?
