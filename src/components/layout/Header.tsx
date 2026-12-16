'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Header() {
  const pathname = usePathname();
  // The menu is open only on the page it was opened on, so any navigation (links, the logo, the
  // browser's Back button) closes it without an effect.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const menuOpen = openOn === pathname;
  const navRef = useRef<HTMLElement>(null);

  const closeMenu = (returnFocus: boolean) => {
    setOpenOn(null);
    if (returnFocus) document.getElementById('mobile-menu-button')?.focus();
  };

  // Move focus to the first item when the menu opens.
  useEffect(() => {
    if (menuOpen) navRef.current?.querySelector<HTMLElement>('a')?.focus();
  }, [menuOpen]);

  const navItems = [
    { href: '/', label: 'Home', icon: 'pi pi-home' },
    { href: '/inventory', label: 'Inventory', icon: 'pi pi-box' },
    { href: '/projects', label: 'Projects', icon: 'pi pi-briefcase' },
    { href: '/dashboard', label: 'Dashboard', icon: 'pi pi-chart-bar' },
    { href: '/orders', label: 'Orders', icon: 'pi pi-shopping-cart' },
  ];

  return (
    <header
      className="bg-white/10 backdrop-blur-lg border-b border-white/20 sticky top-0 z-50"
      onKeyDown={event => {
        if (event.key === 'Escape' && menuOpen) closeMenu(true);
      }}
    >
      <div className="max-w-4xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="text-2xl font-bold text-amber-200 hover:text-amber-100 transition-colors"
          >
            🪵 Wood Forger
          </Link>
          <nav className="hidden md:flex items-center gap-2">
            {navItems.map(item => (
              <Link key={item.href} href={item.href}>
                <Button
                  label={item.label}
                  icon={item.icon}
                  className={`p-button-text ${pathname === item.href ? 'p-button-raised' : ''}`}
                />
              </Link>
            ))}
          </nav>
          <Button
            id="mobile-menu-button"
            icon={menuOpen ? 'pi pi-times' : 'pi pi-bars'}
            className="p-button-text md:hidden"
            aria-label="Menu"
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? 'mobile-nav' : undefined}
            onClick={() => (menuOpen ? closeMenu(true) : setOpenOn(pathname))}
          />
        </div>
        {menuOpen && (
          <nav
            id="mobile-nav"
            ref={navRef}
            aria-label="Mobile"
            className="md:hidden mt-3 flex flex-col gap-1"
          >
            {navItems.map(item => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => closeMenu(false)}
                aria-current={pathname === item.href ? 'page' : undefined}
                className={`p-button p-component p-button-text w-full ${pathname === item.href ? 'p-button-raised' : ''}`}
              >
                <span className={`p-button-icon p-c p-button-icon-left ${item.icon}`} />
                <span className="p-button-label p-c">{item.label}</span>
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
