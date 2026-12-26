import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BarChart3, Bell, BookOpen, BrainCircuit, ChevronDown, Flame, GraduationCap, LayoutDashboard, LogOut, Mail, Menu,
  MessageCircle, Newspaper, PenLine, Phone, Settings, Smartphone, Target, Zap, ClipboardList, Bot, Megaphone,
} from "lucide-react";
import { useMe } from "@/hooks/useMe";
import { useSite } from "@/hooks/useSite";
import { useAlertFeed } from "@/hooks/useAccess";
import { apiGet, apiPost } from "@/lib/api";
import type { Board, NavItem } from "@/lib/types";
import { endSession } from "@/lib/session";
import { setLang, t, useLang } from "@/lib/lang";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

/** "Selected *है*" → the starred words render in the primary colour. */
export function Accent({ text, className = "text-sky-500" }: { text: string; className?: string }) {
  return <>{text.split(/(\*[^*]+\*)/g).map((p, i) => (p.startsWith("*") && p.endsWith("*") && p.length > 2 ? <span key={i} className={className}>{p.slice(1, -1)}</span> : p))}</>;
}

export const DEFAULT_NAV: NavItem[] = [
  { label: "Dashboard", to: "/dashboard", group: "main", highlight: false, badge: "" },
  { label: "Current Affairs", to: "/current-affairs", group: "main", highlight: false, badge: "LIVE" },
  { label: "Test Series", to: "/test-series", group: "main", highlight: false, badge: "" },
  { label: "Courses", to: "/courses", group: "main", highlight: true, badge: "" },
  { label: "Mains", to: "/mains-evaluator", group: "more", highlight: false, badge: "" },
  { label: "PYQ Practice", to: "/pyq-practice", group: "more", highlight: false, badge: "" },
  { label: "AI Examiner", to: "/ai-examiner", group: "more", highlight: false, badge: "" },
  { label: "AI Mentor", to: "/ai-mentor", group: "more", highlight: false, badge: "" },
  { label: "Material", to: "/study-material", group: "more", highlight: false, badge: "" },
  { label: "Analytics", to: "/analytics", group: "more", highlight: false, badge: "" },
  { label: "Exam Alerts", to: "/alerts", group: "more", highlight: false, badge: "" },
];

const ICONS: [string, typeof Bell][] = [
  ["/dashboard", LayoutDashboard], ["/current-affairs", Newspaper], ["/desk", Megaphone], ["/test-series", Target],
  ["/courses", GraduationCap], ["/mains", PenLine], ["/pyq", ClipboardList], ["/ai-examiner", BrainCircuit],
  ["/ai-mentor", Bot], ["/study", BookOpen], ["/analytics", BarChart3], ["/alerts", Bell], ["/admin", Settings],
];
const iconFor = (to: string) => ICONS.find(([p]) => to.startsWith(p))?.[1] ?? Zap;
const slug = (to: string) => to.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home";

/** The menu: admin's list from site settings, else defaults with nav-visible desks after Current Affairs. */
export function useNavItems(): NavItem[] {
  const { data: site } = useSite();
  const { data: boards } = useQuery({ queryKey: ["boards"], queryFn: () => apiGet<Board[]>("/boards"), staleTime: 60_000 });
  if (site?.nav_items?.length) return site.nav_items.filter((n) => n.group !== "hidden");
  const desks: NavItem[] = (boards ?? []).filter((b) => b.show_in_nav).map((b) => ({ label: b.name, to: `/desk/${b.slug}`, group: "main", highlight: false, badge: "NEW" }));
  return [...DEFAULT_NAV.slice(0, 2), ...desks, ...DEFAULT_NAV.slice(2)];
}

export function Logo({ light = false }: { light?: boolean }) {
  const { data: site } = useSite();
  const name = site?.brand_name ?? "KalamRobot";
  const cut = name.search(/(?<=[a-z])(?=[A-Z])/);
  return (
    <Link to="/" className="group flex min-w-0 items-center gap-2.5" data-testid="brand-logo">
      {site?.logo_url ? (
        <img src={site.logo_url} alt={name} className="h-10 max-w-[120px] shrink-0 rounded-lg object-contain transition-transform group-hover:scale-105" />
      ) : (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-emerald-500 font-heading text-lg font-bold text-white shadow-md shadow-sky-500/30 transition-transform group-hover:rotate-6">
          {name.slice(0, 1)}
        </span>
      )}
      <span className="flex min-w-0 flex-col leading-none">
        <span className={`truncate font-heading text-xl font-bold tracking-tight ${light ? "text-white" : "text-slate-900"}`} data-testid="brand-name">
          {cut > 0 ? <>{name.slice(0, cut)}<span className="text-sky-600">{name.slice(cut)}</span></> : name}
        </span>
        {site?.brand_tag && <span className={`mt-1 truncate text-[9px] font-bold uppercase tracking-[0.22em] ${light ? "text-amber-300" : "text-amber-600"}`} data-testid="brand-tag">{site.brand_tag}</span>}
      </span>
    </Link>
  );
}

function NavPill({ item }: { item: NavItem }) {
  const lang = useLang();
  const Icon = iconFor(item.to);
  return (
    <NavLink to={item.to} data-testid={`nav-link-${slug(item.to)}`} className="relative">
      {({ isActive }) => (
        <span className={`relative flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-[13px] font-semibold transition-colors ${
          isActive ? "text-sky-700" : item.highlight ? "text-white" : "text-slate-600 hover:text-slate-900"}`}>
          {isActive && <motion.span layoutId="nav-active" className="absolute inset-0 rounded-full bg-sky-100/90 ring-1 ring-sky-200" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
          {item.highlight && !isActive && <span className="absolute inset-0 animate-[shimmer_3s_linear_infinite] rounded-full bg-[linear-gradient(110deg,var(--color-sky-600),var(--color-emerald-600),var(--color-sky-600))] bg-[length:200%_100%] shadow-md shadow-sky-600/30" />}
          <Icon className="relative size-4" />
          <span className="relative">{t(item.label, lang)}</span>
          {item.badge && (
            <span className={`relative rounded px-1 text-[9px] font-black leading-4 ${item.badge === "LIVE" ? "animate-pulse bg-rose-600 text-white" : "bg-amber-400 text-slate-900"}`}>{item.badge}</span>
          )}
        </span>
      )}
    </NavLink>
  );
}

function DesktopNav() {
  const items = useNavItems();
  const { data: me } = useMe();
  const { pathname } = useLocation();
  const lang = useLang();
  const main = items.filter((i) => i.group === "main");
  const more = [...items.filter((i) => i.group === "more"), ...(me?.role === "admin" ? [{ label: "Admin", to: "/admin", group: "more", highlight: false, badge: "" }] : [])];
  const moreActive = more.some((m) => pathname.startsWith(m.to));
  return (
    <nav className="hidden items-center gap-0.5 rounded-full border border-slate-200/80 bg-white/70 p-1 shadow-sm backdrop-blur lg:flex" data-testid="desktop-nav">
      {main.map((item) => <NavPill key={item.to} item={item} />)}
      {more.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger data-testid="nav-more-trigger"
            className={`flex items-center gap-1 rounded-full px-3 py-2 text-[13px] font-semibold outline-none transition-colors ${moreActive ? "bg-sky-100 text-sky-700" : "text-slate-600 hover:text-slate-900"}`}>
            ••• More <ChevronDown className="size-3.5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 p-1.5">
            {more.map((m) => {
              const Icon = iconFor(m.to);
              return (
                <DropdownMenuItem key={m.to} asChild>
                  <Link to={m.to} data-testid={`nav-more-${slug(m.to)}`} className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm">
                    <span className="flex size-7 items-center justify-center rounded-lg bg-sky-50 text-sky-700"><Icon className="size-4" /></span>
                    {t(m.label, lang)}
                    {m.badge && <span className="ml-auto rounded bg-amber-400 px-1 text-[9px] font-black">{m.badge}</span>}
                  </Link>
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </nav>
  );
}

function MobileNav({ onNavigate }: { onNavigate: () => void }) {
  const items = useNavItems();
  const { data: me } = useMe();
  const lang = useLang();
  const all = [...items, ...(me?.role === "admin" ? [{ label: "Admin", to: "/admin", group: "more", highlight: false, badge: "" }] : [])];
  return (
    <nav className="mt-4 grid grid-cols-2 gap-2" data-testid="mobile-nav">
      {all.map((item) => {
        const Icon = iconFor(item.to);
        return (
          <NavLink key={item.to} to={item.to} onClick={onNavigate} data-testid={`mobile-nav-${slug(item.to)}`}
            className={({ isActive }) => `flex flex-col items-start gap-2 rounded-2xl border p-3 text-sm font-semibold transition-colors ${isActive ? "border-sky-300 bg-sky-50 text-sky-700" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}>
            <Icon className="size-5 text-sky-600" />{t(item.label, lang)}
          </NavLink>
        );
      })}
    </nav>
  );
}

export function LangToggle() {
  const lang = useLang();
  return (
    <button data-testid="lang-toggle" onClick={() => setLang(lang === "hi" ? "en" : "hi")} title="Hindi Medium mode"
      className="flex items-center rounded-full border border-slate-200 bg-white p-0.5 text-[11px] font-bold">
      <span className={`rounded-full px-2 py-1 transition-colors ${lang === "en" ? "bg-sky-600 text-white" : "text-slate-500"}`}>EN</span>
      <span className={`rounded-full px-2 py-1 transition-colors ${lang === "hi" ? "bg-sky-600 text-white" : "text-slate-500"}`}>हिं</span>
    </button>
  );
}

function AlertBell() {
  const { data } = useAlertFeed();
  const qc = useQueryClient();
  const unread = data?.unread ?? 0;
  return (
    <Popover onOpenChange={(o) => { if (o && unread) void apiPost("/alerts/seen").then(() => qc.invalidateQueries({ queryKey: ["alerts", "feed"] })); }}>
      <PopoverTrigger data-testid="header-alert-bell" className="relative flex size-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:text-sky-700">
        <Bell className={`size-4 ${unread ? "animate-[wiggle_1.2s_ease-in-out_infinite]" : ""}`} />
        {unread > 0 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white" data-testid="header-alert-count">{unread}</span>}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0" data-testid="alert-popover">
        <div className="flex items-center justify-between border-b px-4 py-3"><p className="font-heading text-base font-bold">Exam alerts</p><Link to="/alerts" className="text-xs font-semibold text-sky-700">Manage</Link></div>
        <ul className="max-h-80 divide-y overflow-y-auto">
          {(data?.items ?? []).slice(0, 8).map((a) => (
            <li key={a.post.id}><Link to={`/desk/${a.board_slug}/${a.post.id}`} className={`block px-4 py-2.5 text-sm hover:bg-slate-50 ${a.unread ? "bg-sky-50/60" : ""}`}>
              <span className="text-[10px] font-black uppercase tracking-wider text-rose-600">{a.post.org} · {a.post.category}</span>
              <span className="mt-0.5 block font-medium text-slate-800">{a.post.title}</span></Link></li>
          ))}
          {!data?.items.length && <li className="px-4 py-6 text-center text-sm text-slate-500">Follow exams like UPSC or SSC to get alerts here. <Link to="/alerts" className="font-semibold text-sky-700">Choose exams</Link></li>}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

function UserArea() {
  const { data: me } = useMe();
  const { data: site } = useSite();
  if (!me) {
    return (
      <div className="flex items-center gap-2">
        <Link to="/login" data-testid="header-login-button" className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5">Login</Link>
        {site?.header_cta_label && (
          <Link to={site.header_cta_link || "/courses"} data-testid="header-cta-button"
            className="hidden rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2 text-sm font-bold text-slate-900 shadow-md shadow-orange-500/30 transition-transform hover:-translate-y-0.5 md:inline-block">
            {site.header_cta_label}
          </Link>
        )}
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <AlertBell />
      <DropdownMenu>
        <DropdownMenuTrigger data-testid="header-user-menu" className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-3 outline-none transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-sky-200">
          <span className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-emerald-500 font-heading text-sm font-bold text-white">{me.name.slice(0, 1).toUpperCase()}</span>
          <span className="hidden items-center gap-2 text-xs font-bold sm:flex">
            <span className="flex items-center gap-0.5 text-orange-600" data-testid="header-streak-pill"><Flame className="size-3.5" />{me.streak_count}</span>
            <span className="flex items-center gap-0.5 text-emerald-700" data-testid="header-xp-pill"><Zap className="size-3.5" />{me.xp.toLocaleString("en-IN")}</span>
          </span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <div className="px-3 py-2"><p className="text-sm font-semibold text-slate-900">{me.name}</p><p className="truncate text-xs text-slate-500">{me.email}</p></div>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild><Link to="/my-courses" data-testid="menu-my-courses"><GraduationCap className="size-4" /> My Courses</Link></DropdownMenuItem>
          <DropdownMenuItem asChild><Link to="/alerts" data-testid="menu-alerts"><Bell className="size-4" /> Exam Alerts</Link></DropdownMenuItem>
          <DropdownMenuItem asChild><Link to="/analytics"><BarChart3 className="size-4" /> Analytics</Link></DropdownMenuItem>
          {me.role === "admin" && <DropdownMenuItem asChild><Link to="/admin" data-testid="menu-admin"><Settings className="size-4" /> Admin panel</Link></DropdownMenuItem>}
          <DropdownMenuSeparator />
          <DropdownMenuItem data-testid="header-logout-button" variant="destructive" onClick={() => void endSession("/")}><LogOut className="size-4" /> Log out</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { data: site } = useSite();
  return (
    <div className="sticky top-0 z-50" data-testid="site-header">
      {site?.header_ticker && (
        <div className="overflow-hidden bg-gradient-to-r from-slate-950 via-sky-950 to-slate-950 py-1.5 text-xs font-medium text-white" data-testid="header-ticker">
          <div className="flex w-max animate-[ticker_40s_linear_infinite] gap-16 whitespace-nowrap">
            {[0, 1, 2].map((k) => <span key={k}>{site.header_ticker}</span>)}
          </div>
        </div>
      )}
      <header className="relative flex h-16 items-center justify-between gap-3 bg-white/85 px-4 backdrop-blur-xl sm:px-6">
        <div className="min-w-0 max-w-[240px] shrink"><Logo /></div>
        <DesktopNav />
        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden sm:block"><LangToggle /></div>
          <UserArea />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger data-testid="header-mobile-menu" className="rounded-full border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"><Menu className="size-5" /></SheetTrigger>
            <SheetContent side="right" className="w-80 overflow-y-auto p-5">
              <SheetTitle><Logo /></SheetTitle>
              <div className="mt-4 sm:hidden"><LangToggle /></div>
              <MobileNav onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
        </div>
        <span className="absolute inset-x-0 bottom-0 h-[2px] animate-[shimmer_6s_linear_infinite] bg-[linear-gradient(90deg,transparent,var(--color-sky-500),var(--color-emerald-500),#f59e0b,transparent)] bg-[length:200%_100%]" />
      </header>
    </div>
  );
}

export function SiteFooter() {
  const { data: site } = useSite();
  const items = useNavItems();
  return (
    <footer className="relative overflow-hidden border-t border-slate-200/80 bg-white pt-12" data-testid="site-footer">
      <div className="relative z-10 mx-auto max-w-7xl space-y-8 px-4 sm:px-8">
        {site?.explore_label && (
          <Link to={site.explore_link || "/"} data-testid="footer-explore-button"
            className="inline-block rounded-full bg-orange-600 px-7 py-3 text-lg font-bold text-white shadow-[0_6px_0_rgba(0,0,0,0.08)] ring-4 ring-white transition-transform hover:-translate-y-0.5">{site.explore_label}</Link>
        )}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="space-y-3" data-testid="footer-contact">
            <Logo />
            <p className="max-w-xs text-sm text-slate-500">{site?.footer_text}</p>
            {site?.contact_phone && <a href={`tel:${site.contact_phone}`} className="flex items-center gap-2 text-sm text-slate-700"><Phone className="size-4 text-amber-600" /> {site.contact_phone}</a>}
            {site?.contact_whatsapp && <a href={`https://wa.me/91${site.contact_whatsapp.replace(/\D/g, "").slice(-10)}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-slate-700"><MessageCircle className="size-4 text-emerald-600" /> {site.contact_whatsapp}</a>}
            {site?.contact_email && <a href={`mailto:${site.contact_email}`} className="flex items-center gap-2 text-sm text-slate-700"><Mail className="size-4 text-sky-600" /> {site.contact_email}</a>}
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {items.slice(0, 10).map((i) => <Link key={i.to} to={i.to} className="text-slate-600 hover:text-sky-700">{i.label}</Link>)}
          </div>
          {site && site.app_links.length > 0 && (
            <div className="grid grid-cols-2 gap-2" data-testid="footer-app-links">
              {site.app_links.map((a, i) => (
                <a key={i} href={a.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 transition-colors hover:border-sky-300">
                  <Smartphone className="size-5 text-slate-500" /><span className="text-xs leading-tight text-slate-500">Get it on<br /><b className="text-sm text-slate-900">{a.name}</b></span>
                </a>
              ))}
            </div>
          )}
        </div>
        {site && site.products.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-dashed border-slate-300 pt-4" data-testid="footer-products">
            <span className="text-lg font-semibold text-slate-500">Our Products :</span>
            {site.products.map((p, i) => (
              <a key={i} href={p.url} target={p.url.startsWith("http") ? "_blank" : undefined} rel="noreferrer" data-testid={`footer-product-${i}`}
                className="text-lg text-emerald-600 transition-colors hover:text-emerald-800 hover:underline">{p.name}</a>
            ))}
          </div>
        )}
        <p className="text-xs text-slate-400">© {new Date().getFullYear()} {site?.brand_name}. All rights reserved.</p>
      </div>
      <p aria-hidden className="pointer-events-none select-none text-center font-heading text-[18vw] font-black leading-[0.8] tracking-tighter text-slate-100" data-testid="footer-wordmark">{site?.brand_name}</p>
      {site?.contact_whatsapp && (
        <a href={`https://wa.me/91${site.contact_whatsapp.replace(/\D/g, "").slice(-10)}`} target="_blank" rel="noreferrer" data-testid="whatsapp-float"
          className="fixed bottom-5 right-5 z-40 flex size-12 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xl shadow-emerald-500/40 transition-transform hover:scale-110">
          <MessageCircle className="size-6" />
        </a>
      )}
    </footer>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-svh bg-[#F8FAFC] text-slate-900">
      <SiteHeader />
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
