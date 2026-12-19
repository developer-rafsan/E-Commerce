"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  LuChevronRight,
  LuHouse,
  LuLayoutGrid,
  LuMessageCircle,
  LuShoppingBag,
  LuX,
} from "react-icons/lu";

const navigation = [
  { label: "হোম", href: "/", icon: LuHouse },
  { label: "সকল পণ্য", href: "/shop", icon: LuShoppingBag },
  { label: "ক্যাটাগরি", href: "/categories", icon: LuLayoutGrid },
  { label: "যোগাযোগ", href: "/#contact", icon: LuMessageCircle },
];

export function HeaderNavigation({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onNavigate();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const controls = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      );
      const first = controls.at(0);
      const last = controls.at(-1);
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, [open, onNavigate]);

  return (
    <>
      <div className="hidden sm:block">
        <nav aria-label="প্রধান মেনু" data-component="site-header__navigation" className="border-t border-[#920303] bg-[#a90404]">
          <div className="mx-auto flex max-w-7xl items-center gap-8 px-6 py-2">
            {navigation.map(({ label, href }) => (
              <Link key={href} href={href} className="rounded-lg px-3 py-2 text-base font-semibold text-white">
                {label}
              </Link>
            ))}
          </div>
        </nav>
        <div className="site-header__cut-edge" aria-hidden="true" />
      </div>

      {open && createPortal(
        <div
          className="fixed inset-0 z-[90] bg-black/35"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onNavigate();
          }}
        >
          <aside
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="header-navigation-title"
            data-component="site-header__menu-drawer"
            className="cart-drawer__panel fixed inset-y-0 right-0 z-[91] flex w-full max-w-md flex-col bg-white shadow-2xl outline-none"
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-6">
              <h2 id="header-navigation-title" className="text-xl font-extrabold text-[#167A3C]">
                মেনু
              </h2>
              <button
                type="button"
                onClick={onNavigate}
                aria-label="মেনু বন্ধ করুন"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-gray-700"
              >
                <LuX size={20} />
              </button>
            </div>
            <nav id="header-navigation-drawer" aria-label="প্রধান মেনু" data-component="site-header__menu-links" className="flex-1 px-5 py-4 sm:px-6">
              <ul className="divide-y divide-gray-100">
                {navigation.map(({ label, href, icon: Icon }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={onNavigate}
                      className="flex min-h-14 items-center gap-4 py-3 text-base font-semibold text-gray-800"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e8f2eb] text-[#167A3C]">
                        <Icon size={20} aria-hidden="true" />
                      </span>
                      <span className="flex-1">{label}</span>
                      <LuChevronRight size={19} className="text-gray-400" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        </div>,
        document.body,
      )}
    </>
  );
}
