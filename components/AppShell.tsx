"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ListChecks, Settings, Users } from "lucide-react";
import { Logo } from "./Logo";
import { useToast } from "@/lib/store";
import { Check } from "lucide-react";

const NAV = [
  { href: "/", label: "Dashboard", icon: Home },
  { href: "/children", label: "Children", icon: Users },
  { href: "/tasks", label: "Tasks", icon: ListChecks },
  { href: "/settings", label: "Settings", icon: Settings },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "/";

  return (
    <div className="flex min-h-dvh flex-col">
      {/* top bar */}
      <header className="sticky top-0 z-30 border-b border-line/60 bg-cream/85 backdrop-blur-md">
        <div className="mx-auto flex h-[4.25rem] w-full max-w-3xl items-center justify-between px-5 sm:px-8 md:max-w-5xl">
          <Link href="/" aria-label="Ember home" className="rounded-lg">
            <Logo />
          </Link>
          <span className="hidden items-center gap-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-navy-muted/70 lg:inline-flex">
            Parent controls
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-5 pb-32 pt-6 sm:px-8 sm:pb-36 sm:pt-9 md:max-w-5xl">
        {children}
      </main>

      <Toast />

      <BottomNav pathname={pathname} />
    </div>
  );
}

function BottomNav({ pathname }: { pathname: string }) {
  return (
    <nav
      aria-label="Main"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <div className="pointer-events-auto mx-auto w-full max-w-3xl px-3.5 sm:px-8 md:max-w-5xl">
        <div className="flex items-stretch justify-around rounded-[1.35rem] border border-line/90 bg-paper/95 p-1 shadow-[0_-2px_0_rgba(255,255,255,0.6),0_18px_40px_-18px_rgba(10,35,66,0.35)] backdrop-blur-xl sm:p-1.5">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`group relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-[1rem] px-1 py-3 transition-colors duration-200 sm:py-2.5 ${
                  active ? "text-navy" : "text-navy/40 hover:text-navy/70"
                }`}
              >
                <span className="relative">
                  <Icon
                    size={21}
                    strokeWidth={active ? 2.3 : 1.9}
                    className={`transition-transform duration-200 group-hover:-translate-y-0.5 ${
                      active ? "scale-105" : ""
                    }`}
                  />
                  {active && (
                    <span className="animate-pop absolute -right-2.5 -top-1.5 h-1.5 w-1.5 rounded-full bg-gold" />
                  )}
                </span>
                <span
                  className={`whitespace-nowrap text-[0.6rem] leading-none tracking-[0.01em] ${
                    active ? "font-semibold" : "font-medium"
                  }`}
                >
                  {label}
                </span>
                <span
                  className={`absolute inset-x-6 top-0 h-[3px] rounded-full bg-gold transition-all duration-200 ${
                    active ? "opacity-100" : "opacity-0"
                  }`}
                />
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

function Toast() {
  const { toast } = useToast();
  if (!toast) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[7.6rem] z-40 flex justify-center px-5 sm:bottom-[7.9rem]"
    >
      <div className="animate-pop flex items-center gap-2.5 rounded-full bg-navy px-4 py-2.5 text-[0.82rem] font-medium text-white shadow-lift">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gold text-[#3A2A0F]">
          <Check size={12} strokeWidth={3.2} />
        </span>
        {toast}
      </div>
    </div>
  );
}
