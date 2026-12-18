"use client";

import { useEffect, useState } from "react";
import { LuArrowUp } from "react-icons/lu";

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => setVisible(window.scrollY > 400);
    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    return () => window.removeEventListener("scroll", updateVisibility);
  }, []);

  function scrollToTop() {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "instant" : "smooth" });
  }

  return (
    <button
      type="button"
      data-component="back-to-top"
      onClick={scrollToTop}
      aria-label="পৃষ্ঠার উপরে যান"
      title="উপরে যান"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={`fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] right-4 z-30 flex size-12 items-center justify-center rounded-full bg-[#a90404] text-white shadow-lg transition-opacity motion-reduce:transition-none sm:bottom-6 sm:right-6 ${visible ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <LuArrowUp size={24} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}
