# Firebase Phone Authentication Setup Guide (Production)

পরবর্তীতে যেকোনো প্রজেক্টে **Firebase Phone OTP** সেটআপ করার জন্য এই চেকলিস্টটি ব্যবহার করবেন। 

## ধাপ ১: বেসিক Firebase সেটআপ
1. Firebase Console-এ গিয়ে নতুন একটি প্রজেক্ট খুলুন।
2. **Authentication** > **Get Started**-এ ক্লিক করুন।
3. **Sign-in method** হিসেবে **Phone** এনাবল করুন।

## ধাপ ২: Identity Platform-এ আপগ্রেড করা (খুবই গুরুত্বপূর্ণ)
> [!IMPORTANT]
> সাধারণ Firebase-এ প্রতিদিন মাত্র ১০টি SMS ফ্রি পাঠানো যায়। আনলিমিটেড বা বেশি SMS পাঠাতে হলে প্রজেক্টটিকে **Identity Platform**-এ আপগ্রেড করতে হবে। 

1. Firebase Console-এর বাম দিকের মেনু থেকে **Authentication**-এ ক্লিক করলে উপরে **Identity Platform**-এ আপগ্রেড করার একটি ব্যানার দেখতে পাবেন।
2. সেখানে ক্লিক করে প্রজেক্টটিকে **Blaze Plan** (Pay as you go) এর আন্ডারে আপগ্রেড করুন।

## ধাপ ৩: SMS Region Policy সেট করা
> [!WARNING]
> এটি না করলে নির্দিষ্ট দেশে (যেমন: বাংলাদেশে) SMS যাবে না এবং `billing-not-enabled` এরর আসতে পারে।

1. **Authentication** > **Settings** > **SMS region policy**-তে যান।
2. **Allow only specified regions** সিলেক্ট করে **Bangladesh** (বা আপনার টার্গেট দেশ) অ্যাড করে সেভ করুন।

## ধাপ ৪: reCAPTCHA Enterprise সেটআপ (Error -39 এবং Invalid Site Key ফিক্স)
> [!NOTE]
> Identity Platform আপগ্রেড করলে স্প্যাম ঠেকাতে Firebase স্বয়ংক্রিয়ভাবে **reCAPTCHA Enterprise** এনফোর্স করে। এটি ঠিকমতো কনফিগার না করলে `auth/error-code:-39` বা `auth/invalid-site-key` এরর আসবে।

1. **[Google Cloud Console (reCAPTCHA)](https://console.cloud.google.com/security/recaptcha)**-তে যান।
2. **Create Key**-তে ক্লিক করুন।
   - **Display name:** আপনার প্রজেক্টের নাম দিন (যেমন: ISP Manager Login)।
   - **Type:** WEB সিলেক্ট করুন।
   - **Domains:** আপনার প্রোডাকশন ডোমেইন দিন (যেমন: `ispsolution.vercel.app`)। 
   - **Challenge:** No সিলেক্ট করুন (যেহেতু আমরা Invisible reCAPTCHA ব্যবহার করব)।
3. সেভ বা ক্রিয়েট করার পর যে **Site Key** (ID) দিবে সেটি কপি করুন।
4. এবার **Firebase Console** > **Authentication** > **Settings** > **reCAPTCHA**-তে যান।
5. নিচে **Configure site keys**-এ ক্লিক করে **Web (`</>`)** সিলেক্ট করুন এবং কপি করা Site Key টি পেস্ট করে সেভ করুন।

## ধাপ ৫: Test Number অ্যাড করা (Rate Limit বা Too-many-requests থেকে বাঁচতে)
> [!TIP]
> টেস্টিংয়ের সময় বারবার রিয়েল নম্বরে OTP পাঠালে Firebase স্প্যাম ভেবে নম্বরটি ১ ঘণ্টার জন্য ব্লক করে দেয় (`too-many-requests` এরর)। এটি থেকে বাঁচতে Test Number ব্যবহার করুন।

1. **Authentication** > **Sign-in method** > **Phone**-এ যান।
2. নিচে **Phone numbers for testing (optional)** সেকশনে ক্লিক করুন।
3. আপনার নিজের নম্বর (যেমন: `+88018XXXXXXXX`) এবং একটি ডামি কোড (যেমন: `123456`) অ্যাড করে রাখুন। 
4. ডেভেলপমেন্ট করার সময় এই নম্বর এবং কোড দিয়েই লগইন করুন। এতে কোনো আসল SMS যাবে না, ফলে লিমিটও শেষ হবে্বা না।

---

## ফ্রন্টএন্ড কোডের ক্ষেত্রে মনে রাখার বিষয়:
1. `RecaptchaVerifier` বারবার রেন্ডার হলে `reCAPTCHA has already been rendered` এরর আসে। এটি ঠিক করতে Singleton প্যাটার্ন ব্যবহার করে একবারই ভেরিফায়ার তৈরি করতে হবে।
2. স্প্যামিং রোধ করতে লগইন বাটনে অবশ্যই একটি ৬০ সেকেন্ডের **Cooldown Timer** ব্যবহার করবেন। 
