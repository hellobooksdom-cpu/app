import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Flame, LogOut, Menu, Zap } from "lucide-react";
import { useMe } from "@/hooks/useMe";
import { useSite } from "@/hooks/useSite";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import type { Board } from "@/lib/types";
import { endSession } from "@/lib/session";
import { setLang, t, useLang } from "@/lib/lang";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const NAV = [
  { to: "/dashboard", label: "Dashboard", testid: "nav-link-dashboard" },
  { to: "/current-affairs", label: "Current Affairs", testid: "nav-link-current-affairs" },
  { to: "/pyq-practice", label: "PYQ Practice", testid: "nav-link-pyq" },
  { to: "/test-series", label: "Test Series", testid: "nav-link-tests" },
  { to: "/mains-evaluator", label: "Mains", testid: "nav-link-mains" },
  { to: "/ai-examiner", label: "AI Examiner", testid: "nav-link-examiner" },
  { to: "/ai-mentor", label: "AI Mentor", testid: "nav-link-mentor" },
  { to: "/study-material", label: "Material", testid: "nav-link-material" },
  { to: "/analytics", label: "Analytics", testid: "nav-link-analytics" },
];

export function Logo({ light = false }: { light?: boolean }) {
  const { data: site } = useSite();
  const name = site?.brand_name ?? "KalamRobot";
  // Two-tone wordmark: second half in the primary colour (e.g. Kalam|Robot).
  const cut = name.search(/(?<=[a-z])(?=[A-Z])/);
  return (
    <Link to="/" className="flex items-center gap-2" data-testid="brand-logo">
      {site?.logo_url && <img src={site.logo_url} alt={name} className="h-8 w-auto" />}
      <span className={`font-heading text-2xl tracking-tight ${light ? "text-white" : "text-slate-900"}`} data-testid="brand-name">
        {cut > 0 ? <>{name.slice(0, cut)}<span className="text-sky-600">{name.slice(cut)}</span></> : name}
      </span>
      {site?.brand_tag && (
        <span className="hidden rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-sky-700 sm:inline">
          {site.brand_tag}
        </span>
      )}
    </Link>
  );
}

export function SiteFooter() {
  const { data: site } = useSite();
  return (
    <footer className="border-t border-slate-200/80 bg-white py-10" data-testid="site-footer">
      <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-8">
        {site?.explore_label && (
          <Link to={site.explore_link || "/"} data-testid="footer-explore-button"
            className="inline-block rounded-full bg-orange-600 px-7 py-3 text-lg font-bold text-white shadow-[0_6px_0_rgba(0,0,0,0.08)] ring-4 ring-white transition-transform hover:-translate-y-0.5">
            {site.explore_label}
          </Link>
        )}
        {site && site.products.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-dashed border-slate-300 pt-4" data-testid="footer-products">
            <span className="text-lg font-semibold text-slate-500">Our Products :</span>
            {site.products.map((p, i) => (
              <a key={i} href={p.url} target={p.url.startsWith("http") ? "_blank" : undefined} rel="noreferrer" data-testid={`footer-product-${i}`}
                className="text-lg text-emerald-600 transition-colors hover:text-emerald-800 hover:underline">{p.name}</a>
            ))}
          </div>
        )}
        <div className="flex flex-col items-center gap-2 text-center">
          <Logo />
          <p className="max-w-xl text-xs text-slate-400">{site?.footer_text}</p>
        </div>
      </div>
    </footer>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const { data: me } = useMe();
  const lang = useLang();
  const { data: boards } = useQuery({ queryKey: ["boards"], queryFn: () => apiGet<Board[]>("/boards"), staleTime: 60_000 });
  const desks = (boards ?? []).filter((b) => b.show_in_nav).map((b) => ({ to: `/desk/${b.slug}`, label: b.name, testid: `nav-link-desk-${b.slug}` }));
  const base = [...NAV.slice(0, 2), ...desks, ...NAV.slice(2), { to: "/courses", label: "Courses", testid: "nav-link-courses" }];
  const items = me?.role === "admin" ? [...base, { to: "/admin", label: "Admin", testid: "nav-link-admin" }] : base;
  return (
    <nav className="flex flex-col gap-1 xl:max-w-[62vw] xl:flex-row xl:items-center xl:gap-0.5 xl:overflow-x-auto">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          data-testid={item.testid}
          onClick={onNavigate}
          className={({ isActive }) =>
            `whitespace-nowrap rounded-lg px-2.5 py-2 text-sm transition-colors xl:py-1.5 ${
              isActive
                ? "bg-sky-50 font-semibold text-sky-700"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`
          }
        >
          {t(item.label, lang)}
        </NavLink>
      ))}
    </nav>
  );
}

export function LangToggle() {
  const lang = useLang();
  return (
    <button
      data-testid="lang-toggle"
      onClick={() => setLang(lang === "hi" ? "en" : "hi")}
      title="Hindi Medium mode"
      className="flex items-center rounded-full border border-slate-200 bg-white p-0.5 text-xs font-semibold"
    >
      <span className={`rounded-full px-2 py-1 transition-colors ${lang === "en" ? "bg-sky-600 text-white" : "text-slate-500"}`}>EN</span>
      <span className={`rounded-full px-2 py-1 transition-colors ${lang === "hi" ? "bg-sky-600 text-white" : "text-slate-500"}`}>हिं</span>
    </button>
  );
}

function UserPill() {
  const { data: me } = useMe();
  if (!me) {
    return (
      <Link
        to="/login"
        data-testid="header-login-button"
        className="rounded-full bg-sky-600 px-4 py-1.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-sky-700"
      >
        Login
      </Link>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <span
        className="hidden items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 sm:flex"
        data-testid="header-streak-pill"
      >
        <Flame className="size-3.5" /> {me.streak_count}d
      </span>
      <span
        className="hidden items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 sm:flex"
        data-testid="header-xp-pill"
      >
        <Zap className="size-3.5" /> {me.xp.toLocaleString("en-IN")} XP
      </span>
      <DropdownMenu>
        <DropdownMenuTrigger
          data-testid="header-user-menu"
          className="flex size-9 items-center justify-center rounded-full bg-sky-600 font-heading text-base text-white ring-sky-200 outline-none focus-visible:ring-2"
        >
          {me.name.slice(0, 1).toUpperCase()}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <div className="px-3 py-2">
            <p className="text-sm font-semibold text-slate-900">{me.name}</p>
            <p className="text-xs text-slate-500">{me.email}</p>
          </div>
          <DropdownMenuItem
            data-testid="header-logout-button"
            variant="destructive"
            onClick={() => void endSession("/")}
          >
            <LogOut className="size-4" /> Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-svh bg-[#F8FAFC] text-slate-900">
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-xl sm:px-8">
        <div className="flex items-center gap-4">
          <Logo />
        </div>
        <div className="hidden xl:block">
          <NavLinks />
        </div>
        <div className="flex items-center gap-2">
          <LangToggle />
          <UserPill />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              data-testid="header-mobile-menu"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 xl:hidden"
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-72 p-4">
              <SheetTitle>
                <span className="font-heading text-xl">
                  Kalam<span className="text-sky-600">Robot</span>
                </span>
              </SheetTitle>
              <NavLinks onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8">{children}</main>
      <SiteFooter />
    </div>
  );
}

export function PageLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3" data-testid="page-loader">
      <div className="size-8 animate-spin rounded-full border-[3px] border-sky-200 border-t-sky-600" />
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  );
}

export function OfflineNotice({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm" data-testid="offline-notice">
      <p className="font-heading text-xl text-slate-900">{title}</p>
      <p className="mt-2 text-sm text-slate-500">{hint}</p>
    </div>
  );
}
