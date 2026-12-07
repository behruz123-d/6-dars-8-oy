"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, ShieldCheck, ShoppingBag, ShoppingCart, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { cx } from "@/lib/utils";

export default function Navbar() {
  const { user, ready, cartCount, logout } = useApp();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/", label: "Mahsulotlar" },
    ...(user ? [{ href: "/orders", label: "Buyurtmalarim" }] : []),
    ...(user?.role === "admin" ? [{ href: "/admin", label: "Admin panel" }] : []),
  ];

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            <ShoppingBag className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-bold tracking-tight text-slate-900">Mini Dokon</span>
        </Link>

        {/* Desktop menyu */}
        <nav className="hidden h-full items-stretch gap-2 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cx(
                "flex items-center gap-1.5 border-b-2 px-3 text-sm font-semibold transition-colors",
                isActive(l.href) ? "border-brand-600 text-brand-700" : "border-transparent text-slate-600 hover:text-slate-900"
              )}
            >
              {l.href === "/admin" && <ShieldCheck className="h-4 w-4" />}
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/cart"
            className="relative rounded-lg p-2.5 text-slate-700 transition hover:bg-slate-100"
            aria-label="Savat"
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-sun-400 px-1 text-[11px] font-bold text-slate-900">
                {cartCount}
              </span>
            )}
          </Link>

          <div className="hidden items-center gap-2 md:flex">
            {!ready ? (
              <div className="h-9 w-28 animate-pulse rounded-lg bg-slate-100" />
            ) : user ? (
              <>
                <div className="flex items-center gap-2 rounded-lg border border-slate-200 py-1 pr-3 pl-1">
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-600 text-xs font-bold text-white uppercase">
                    {user.name.charAt(0)}
                  </span>
                  <span className="max-w-28 truncate text-sm font-medium text-slate-700">{user.name}</span>
                </div>
                <button onClick={logout} className="btn btn-secondary btn-sm" title="Chiqish">
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn btn-secondary btn-sm">
                  Kirish
                </Link>
                <Link href="/register" className="btn btn-primary btn-sm">
                  Ro&apos;yxatdan o&apos;tish
                </Link>
              </>
            )}
          </div>

          <button
            className="rounded-lg p-2.5 text-slate-600 hover:bg-slate-100 md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label="Menyu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobil menyu */}
      {open && (
        <div className="border-t border-slate-100 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={cx(
                  "rounded-lg px-3.5 py-2.5 text-sm font-medium",
                  isActive(l.href) ? "bg-brand-50 text-brand-700" : "text-slate-600"
                )}
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-2 flex gap-2 border-t border-slate-100 pt-3">
              {user ? (
                <button
                  onClick={() => {
                    setOpen(false);
                    logout();
                  }}
                  className="btn btn-secondary w-full"
                >
                  <LogOut className="h-4 w-4" /> Chiqish ({user.name})
                </button>
              ) : (
                <>
                  <Link href="/login" onClick={() => setOpen(false)} className="btn btn-secondary flex-1">
                    Kirish
                  </Link>
                  <Link href="/register" onClick={() => setOpen(false)} className="btn btn-primary flex-1">
                    Ro&apos;yxatdan o&apos;tish
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
