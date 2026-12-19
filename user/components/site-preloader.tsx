"use client";

import { useEffect, useState } from "react";

export function SitePreloader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const startedAt = performance.now();
    let hideTimer: number | undefined;
    const fallbackTimer = window.setTimeout(() => setVisible(false), 6000);

    const hideAfterLoad = () => {
      const minimumTimeLeft = Math.max(0, 550 - (performance.now() - startedAt));
      hideTimer = window.setTimeout(() => setVisible(false), minimumTimeLeft);
    };

    if (document.readyState === "complete") {
      hideAfterLoad();
    } else {
      window.addEventListener("load", hideAfterLoad, { once: true });
    }

    return () => {
      window.removeEventListener("load", hideAfterLoad);
      window.clearTimeout(fallbackTimer);
      if (hideTimer !== undefined) window.clearTimeout(hideTimer);
    };
  }, []);

  return (
    <div className={`site-preloader${visible ? "" : " site-preloader--hidden"}`} aria-hidden="true">
      <span className="site-preloader__logo">
        <span className="site-preloader__badge">SU</span>
        <span className="site-preloader__letters">MU</span>
      </span>
    </div>
  );
}
