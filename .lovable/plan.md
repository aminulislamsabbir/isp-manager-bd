
সমস্যাটা এখন পরিষ্কার: poster পুরোটা render হচ্ছে, কিন্তু QR block-এর ভিতরের QR graphic `html2canvas`-এ reliably capture হচ্ছে না। তাই current issue `layout` না, specific করে `QR rendering pipeline` fragile হয়ে গেছে।

Do I know what the issue is? Yes.

আসল সমস্যা:
- `src/components/dashboard/ComplaintLinkCard.tsx`-এ poster-এর ভিতরে QR component (`QRCodeSVG`) directly render করা হচ্ছে
- তারপর `html2canvas` hidden/off-screen poster capture করছে
- এই nested QR component capture stage-এ drop হয়ে blank box হয়ে যাচ্ছে
- user যেহেতু simple রাখতে বলেছে, fancy poster logic কমিয়ে robust render path নিতে হবে

## Plan

1. `src/components/dashboard/ComplaintLinkCard.tsx`-এ poster design simplify করবো  
   - extra fragile decoration/icon কমাবো  
   - plain header, heading, QR area, link text, steps, bottom strip রাখবো  
   - goal: printable but simple A4 poster

2. Poster-এর ভিতরে direct `QRCodeSVG` / complex QR component আর রাখবো না  
   - instead QR-কে আগে real image/data URL বানানো হবে  
   - তারপর poster-এ normal `<img>` হিসেবে বসানো হবে  
   - `html2canvas` plain image অনেক বেশি reliably capture করে

3. QR source stable করবো  
   - visible QR canvas বা dedicated hidden QR canvas থেকে QR image data নেওয়া হবে  
   - slug/link change হলে QR image refresh হবে  
   - download click-এর আগে ensure করা হবে QR image ready আছে

4. `downloadPoster()` flow simplify করবো  
   - toast: “পোস্টার তৈরি হচ্ছে...”  
   - font ready + one render tick wait  
   - poster capture  
   - filename `[slug]-poster.png`  
   - success toast unchanged

5. Hidden poster structure safer করবো  
   - fixed A4 size থাকবে: `794x1123`  
   - off-screen rendering থাকবে, but poster content হবে plain HTML + `<img>`  
   - no dependency on html2canvas capturing nested QR SVG/canvas internals

## কেন এটা সঠিক fix

- blank QR-এর root cause এড়ানো যাবে
- design “simple” থাকবে
- same business name, same slug URL, same download UX থাকবে
- scanযোগ্য QR reliably PNG-তে আসবে

## Scope

- শুধু `src/components/dashboard/ComplaintLinkCard.tsx`
- no DB/auth changes
- no unrelated dashboard changes

## Verify after implementation

- `QR ডাউনলোড` দিলে QR image visible আসে
- downloaded PNG থেকে QR scan করলে `/c/{slug}` open হয়
- business name + link + bottom strip ঠিক থাকে
- blank box আর আসে না
