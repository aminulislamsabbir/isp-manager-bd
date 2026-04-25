import { useEffect } from "react";

/**
 * Adds `is-visible` to any element with the `.reveal` class
 * once it scrolls into view. Idempotent + cheap.
 */
export function useScrollReveal() {
  useEffect(() => {
    // Add a small delay to ensure elements are in the DOM after hydration/lazy-loading
    const timer = setTimeout(() => {
      const els = document.querySelectorAll<HTMLElement>(".reveal");
      if (!("IntersectionObserver" in window) || els.length === 0) {
        els.forEach((el) => el.classList.add("is-visible"));
        return;
      }

      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: "0px 0px -40px 0px" },
      );

      els.forEach((el) => io.observe(el));
    }, 100);

    return () => clearTimeout(timer);
  }, []);
}
