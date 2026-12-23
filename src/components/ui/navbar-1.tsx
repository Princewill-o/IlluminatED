"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ChevronDown, Menu, X } from "lucide-react";
import { AnimatePresence, LazyMotion, MotionConfig } from "motion/react";
import * as m from "motion/react-m";

import { cn } from "@/lib/utils";

/** The animation code loads after the page; the bar itself is visible without it. */
const loadFeatures = () => import("@/components/ui/motion-features").then((mod) => mod.default);

export interface Navbar1Link {
  title: string;
  href: string;
  description?: string;
  icon?: React.ReactNode;
}
export interface Navbar1Group {
  label: string;
  items: Navbar1Link[];
}

/**
 * Floating pill navigation, adapted from the Navbar1 component.
 * Each group opens a small panel of links (click, or keyboard); on phones the
 * whole menu slides in from the right.
 */
export function Navbar1({
  logo,
  groups,
  actions,
  cta,
  mobileCta,
  logoHref = "/",
  logoLabel = "IlluminatED home",
}: {
  /** Home link content, usually the logo. */
  logo: React.ReactNode;
  groups: Navbar1Group[];
  /** Small controls shown before the CTA, e.g. a theme toggle. */
  actions?: React.ReactNode;
  cta?: React.ReactNode;
  mobileCta?: React.ReactNode;
  logoHref?: string;
  logoLabel?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const pathname = usePathname();
  const barRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  const toggleMenu = () => setIsOpen((o) => !o);

  // Close everything when the page changes.
  useEffect(() => {
    setIsOpen(false);
    setOpenGroup(null);
  }, [pathname]);

  // Escape closes; clicking outside closes a desktop panel.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        setOpenGroup(null);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node))
        setOpenGroup(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, []);

  // Keep keyboard focus inside the open phone menu: Tab and Shift+Tab wrap around.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !menuRef.current) return;
      const focusable = Array.from(
        menuRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null || el === closeRef.current);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      const inside = menuRef.current.contains(active);
      if (e.shiftKey && (active === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen]);

  // When the menu closes, put focus back on the button that opened it.
  useEffect(() => {
    if (wasOpen.current && !isOpen) openerRef.current?.focus();
    wasOpen.current = isOpen;
  }, [isOpen]);

  // Stop the page scrolling behind the open phone menu.
  useEffect(() => {
    document.documentElement.style.overflow = isOpen ? "hidden" : "";
    // Move focus into the menu for keyboard and screen reader users.
    if (isOpen) setTimeout(() => closeRef.current?.focus(), 50);
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [isOpen]);

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(href + "/"));

  return (
    <LazyMotion features={loadFeatures}><MotionConfig reducedMotion="user">
      <div className="pointer-events-none sticky top-0 z-50 flex w-full justify-center px-3 pt-3 pb-2 sm:px-4 sm:pt-4">
        <div
          ref={barRef}
          className="bg-background pointer-events-auto relative flex w-full max-w-7xl items-center justify-between gap-3 rounded-2xl border-2 !border-[#1d1a4a] py-1.5 pr-2 pl-3 shadow-[0_4px_0_#1d1a4a] sm:pl-4 dark:!border-[var(--site-line)] dark:shadow-[0_4px_0_var(--site-shadow)]"
        >
          <m.div
            className="flex shrink-0 items-center"
          >
            <Link prefetch={false}
              href={logoHref}
              aria-label={logoLabel}
              className="flex min-h-11 items-center rounded-full"
            >
              {logo}
            </Link>
          </m.div>

          {/* Desktop navigation */}
          <nav aria-label="Main" className="hidden shrink-0 items-center gap-1 xl:flex">
            {groups.map((group, i) => {
              const active = group.items.some((it) => isActive(it.href));
              const open = openGroup === group.label;
              const panelId = `nav-panel-${i}`;
              return (
                <m.div
                  key={group.label}
                  className="relative"
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenGroup(open ? null : group.label)}
                    className={cn(
                      "hover:bg-muted flex min-h-11 items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold transition-colors",
                      (active || open) && "text-primary",
                      open && "bg-muted",
                    )}
                  >
                    {group.label}
                    <ChevronDown
                      className={cn(
                        "size-3.5 opacity-60 transition-transform",
                        open && "rotate-180",
                      )}
                      aria-hidden
                    />
                  </button>
                  <AnimatePresence>
                    {open && (
                      <div className="absolute top-[calc(100%+14px)] left-1/2 w-[480px] -translate-x-1/2">
                        <m.div
                          id={panelId}
                          initial={{ opacity: 0, y: -6, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -6, scale: 0.98 }}
                          transition={{ duration: 0.16 }}
                          className="bg-popover text-popover-foreground max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-2xl border p-2 shadow-xl"
                        >
                          <ul className="grid grid-cols-2 gap-1">
                            {group.items.map((item) => (
                              <li key={item.href}>
                                <Link prefetch={false}
                                  href={item.href}
                                  onClick={() => setOpenGroup(null)}
                                  aria-current={
                                    isActive(item.href) ? "page" : undefined
                                  }
                                  className="hover:bg-muted aria-[current=page]:bg-muted flex items-start gap-3 rounded-xl px-3 py-2.5"
                                >
                                  {item.icon && <span className="mt-0.5 shrink-0" aria-hidden>{item.icon}</span>}
                                  <span className="min-w-0">
                                  <span className="block text-sm font-semibold">
                                    {item.title}
                                  </span>
                                  {item.description && (
                                    <span className="text-muted-foreground mt-0.5 block text-sm leading-snug">
                                      {item.description}
                                    </span>
                                  )}
                                  </span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </m.div>
                      </div>
                    )}
                  </AnimatePresence>
                </m.div>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            {actions}
            {cta && (
              <m.div
                className={cn(groups.length ? "hidden xl:block" : "block")}
              >
                {cta}
              </m.div>
            )}
            {/* Phone and tablet menu button */}
            <m.button
              type="button"
              className={cn(
                "hover:bg-muted flex size-11 items-center justify-center rounded-full xl:hidden",
                !groups.length && "hidden",
              )}
              onClick={toggleMenu}
              ref={openerRef}
              whileTap={{ scale: 0.9 }}
              aria-expanded={isOpen}
              aria-controls="mobile-menu"
              aria-label="Open menu"
            >
              <Menu className="size-5" aria-hidden />
            </m.button>
          </div>
        </div>
      </div>

      {/* Phone and tablet menu */}
      <AnimatePresence>
        {isOpen && (
          <m.div
            id="mobile-menu"
            ref={menuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="bg-background fixed inset-0 z-[60] overflow-y-auto px-6 pt-20 pb-10 xl:hidden"
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
          >
            <m.button
              type="button"
              className="hover:bg-muted absolute top-5 right-5 flex size-11 items-center justify-center rounded-full"
              onClick={toggleMenu}
              whileTap={{ scale: 0.9 }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15 }}
              aria-label="Close menu"
              ref={closeRef}
            >
              <X className="size-6" aria-hidden />
            </m.button>
            <nav aria-label="Mobile" className="mx-auto max-w-md space-y-7">
              {groups.map((group, i) => (
                <m.div
                  key={group.label}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 + 0.08 }}
                >
                  <p className="text-muted-foreground mb-1 text-sm font-semibold">
                    {group.label}
                  </p>
                  <ul className={cn("grid gap-x-4 gap-y-1",group.items.some(item=>Boolean(item.icon)) ? "grid-cols-1 min-[420px]:grid-cols-2" : "grid-cols-2")}>
                    {group.items.map((item) => (
                      <li key={item.href}>
                        <Link prefetch={false}
                          href={item.href}
                          onClick={toggleMenu}
                          aria-current={
                            isActive(item.href) ? "page" : undefined
                          }
                          className="aria-[current=page]:text-primary flex min-h-11 items-center gap-2 py-1.5 text-base font-medium"
                        >
                          {item.icon && <span className="shrink-0" aria-hidden>{item.icon}</span>}
                          <span>{item.title}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </m.div>
              ))}
              {mobileCta && (
                <m.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="border-t pt-6"
                >
                  {mobileCta}
                </m.div>
              )}
            </nav>
          </m.div>
        )}
      </AnimatePresence>
    </MotionConfig></LazyMotion>
  );
}
