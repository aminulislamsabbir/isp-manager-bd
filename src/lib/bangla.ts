// Bangla numerals + relative time helpers
const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export const toBn = (n: number | string): string =>
  String(n).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);

export const banglaDate = (d: Date = new Date()): string => {
  try {
    return new Intl.DateTimeFormat("bn-BD", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(d);
  } catch {
    return d.toDateString();
  }
};

export const banglaRelative = (iso: string): string => {
  const then = new Date(iso).getTime();
  const diffSec = Math.max(1, Math.floor((Date.now() - then) / 1000));
  if (diffSec < 60) return `${toBn(diffSec)} সেকেন্ড আগে`;
  const m = Math.floor(diffSec / 60);
  if (m < 60) return `${toBn(m)} মিনিট আগে`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${toBn(h)} ঘণ্টা আগে`;
  const days = Math.floor(h / 24);
  if (days < 30) return `${toBn(days)} দিন আগে`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${toBn(months)} মাস আগে`;
  return `${toBn(Math.floor(months / 12))} বছর আগে`;
};
