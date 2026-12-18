"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { HeaderNavigation } from "./header-navigation";
import { HeaderMenuToggle } from "./header-menu-toggle";

type HeaderMainProps = {
  logo: ReactNode;
  search: ReactNode;
  actions: ReactNode;
};

export function HeaderMain({ logo, search, actions }: HeaderMainProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <div data-component="site-header__main" className="mx-auto grid max-w-7xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 px-4 py-2 sm:gap-6 sm:px-6 sm:py-3 xl:grid-cols-[minmax(0,1fr)_minmax(0,590px)_minmax(0,1fr)]">
        <div className="col-start-1 row-start-1 justify-self-start">{logo}</div>
        <div className="col-span-3 row-start-2 min-w-0 lg:col-span-1 lg:col-start-2 lg:row-start-1">{search}</div>
        <div data-component="site-header__actions" className="col-start-3 row-start-1 flex items-center justify-self-end gap-2 sm:gap-3">
          {actions}
          <div className="hidden sm:contents"><HeaderMenuToggle open={menuOpen} onToggle={() => setMenuOpen(value => !value)} /></div>
        </div>
      </div>
      <HeaderNavigation open={menuOpen} onNavigate={() => setMenuOpen(false)} />
    </>
  );
}
