import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion, useScroll, useTransform } from "motion/react";
import {
  ArrowDown, BookOpenCheck, BrainCircuit, CalendarCheck, ChevronRight, Newspaper, PenLine, PlayCircle, Sparkles, Target,
} from "lucide-react";
import { apiGet } from "@/lib/api";
import type { SiteSettings } from "@/lib/types";
import { Logo } from "@/components/AppShell";

const HERO_FALLBACK = "https://static.prod-images.emergentagent.com/jobs/d1128a5a-f4ac-4494-87e8-e80fb4828f04/images/030f90262fcf101a80293d8b071277b83a95da2918683465ce91ecfd287b64b9.jpeg";
const DEFAULTS: SiteSettings = {
  hero_title: "Your Journey to LBSNAA Starts Today",
  hero_subtitle: "Your personal AI mentor for UPSC — daily current affairs, 15+ years of PYQ patterns, AI-evaluated mains answers and a mentor that never sleeps.",
  hero_image_url: HERO_FALLBACK, hero_badge: "6 Lakh+ MCQs practised last month", cta_label: "Get Started Free",
  announcement: "", banners: [], stats: [], testimonials: [],
};

const FEATURES = [
  { icon: CalendarCheck, title: "Daily Targets & Streaks", body: "Read the day's current affairs, attempt 10 PYQs, write one answer. The streak keeps you honest.", to: "/dashboard" },
  { icon: PenLine, title: "60-Second Mains Evaluation", body: "A 7-point rubric x-ray of every answer with an upgrade plan ranked by impact.", to: "/mains-evaluator" },
  { icon: BrainCircuit, title: "AI Examiner", body: "Frame fresh UPSC-style MCQs from any topic — with the trap engineered and explained.", to: "/ai-examiner" },
  { icon: Newspaper, title: "Priority Current Affairs", body: "News filtered by UPSC yield, with images, video and a linked MCQ.", to: "/current-affairs" },
  { icon: BookOpenCheck, title: "PYQ Practice Arena", body: "15+ years of PYQs with examiner's lens and how other aspirants answered.", to: "/pyq-practice" },
  { icon: Target, title: "Timed Test Series", body: "Sectionals and full mocks with negative marking and a live question palette.", to: "/test-series" },
  { icon: PlayCircle, title: "Video Lectures & Notes", body: "Curated lectures, audio and PDF notes organised by subject.", to: "/study-material" },
];

const reveal = { initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-80px" }, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } };

function Cloud({ className, delay }: { className: string; delay: number }) {
  return (
    <motion.div className={`pointer-events-none absolute rounded-full bg-white/80 blur-2xl ${className}`}
      animate={{ x: [0, 40, 0] }} transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay }} />
  );
}

function BannerCarousel({ banners }: { banners: SiteSettings["banners"] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (banners.length < 2) return;
    const id = setInterval(() => setI((x) => (x + 1) % banners.length), 5000);
    return () => clearInterval(id);
  }, [banners.length]);
  if (banners.length === 0) return null;
  const b = banners[i % banners.length];
  return (
    <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-8" data-testid="landing-banners">
      <motion.div key={i} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-sky-700 to-sky-500 text-white shadow-xl">
        {b.image_url && <img src={b.image_url} alt={b.title} className="absolute inset-0 h-full w-full object-cover opacity-40" />}
        <div className="relative flex flex-col gap-3 p-10 sm:p-14">
          <h3 className="font-heading text-3xl sm:text-4xl" data-testid="landing-banner-title">{b.title}</h3>
          {b.subtitle && <p className="max-w-xl text-sky-50">{b.subtitle}</p>}
          {b.link && <Link to={b.link} className="mt-2 inline-flex w-fit items-center gap-1 rounded-full bg-white px-5 py-2 text-sm font-semibold text-sky-700">Explore <ChevronRight className="size-4" /></Link>}
        </div>
        {banners.length > 1 && (
          <div className="absolute bottom-4 right-6 flex gap-1.5">
            {banners.map((_, j) => <button key={j} aria-label={`banner ${j + 1}`} onClick={() => setI(j)} className={`h-2 rounded-full transition-all ${j === i ? "w-6 bg-white" : "w-2 bg-white/50"}`} />)}
          </div>
        )}
      </motion.div>
    </section>
  );
}

export default function Landing() {
  const { data } = useQuery({ queryKey: ["site"], queryFn: () => apiGet<SiteSettings>("/site"), retry: false });
  const site = { ...DEFAULTS, ...(data ?? {}) };
  const heroImg = site.hero_image_url || HERO_FALLBACK;
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const arcY = useTransform(scrollYProgress, [0, 1], ["0%", "-40%"]);
  const titleWords = site.hero_title.split(" ");

  return (
    <div className="min-h-svh overflow-x-hidden bg-[#F8FAFC] text-slate-900">
      {site.announcement && <div className="bg-emerald-600 px-4 py-2 text-center text-sm font-medium text-white" data-testid="landing-announcement">{site.announcement}</div>}
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-xl sm:px-8">
        <Logo />
        <nav className="hidden items-center gap-6 text-sm text-slate-600 md:flex">
          <Link to="/current-affairs" className="hover:text-sky-700" data-testid="landing-nav-ca">Current Affairs</Link>
          <Link to="/mains-evaluator" className="hover:text-sky-700" data-testid="landing-nav-mains">Daily Mains Question</Link>
          <Link to="/pyq-practice" className="hover:text-sky-700" data-testid="landing-nav-pyq">Previous Year Questions</Link>
          <Link to="/study-material" className="hover:text-sky-700" data-testid="landing-nav-material">Study Material</Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link to="/login" data-testid="landing-nav-login" className="text-sm font-semibold text-slate-600 hover:text-sky-700">Login</Link>
          <Link to="/login" data-testid="landing-nav-get-started" className="rounded-full bg-sky-600 px-4 py-1.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-sky-700">{site.cta_label}</Link>
        </div>
      </header>

      {/* Hero — SuperKalam: sweeping green arc, serif title, LBSNAA illustration with parallax */}
      <section ref={heroRef} className="relative min-h-[calc(100svh-4rem)] overflow-hidden bg-gradient-to-b from-[#E0F2FE] via-[#F0F9FF] to-white">
        <Cloud className="left-[5%] top-24 h-24 w-72" delay={0} />
        <Cloud className="right-[8%] top-40 h-20 w-64" delay={4} />
        <motion.svg style={{ y: arcY }} viewBox="0 0 1440 260" preserveAspectRatio="none" className="absolute inset-x-0 top-6 h-44 w-full" aria-hidden>
          <motion.path d="M-20 40 Q 720 300 1460 60" fill="none" stroke="#22C55E" strokeWidth="58" strokeLinecap="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }} />
        </motion.svg>

        <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-4 pt-40 text-center sm:pt-48">
          <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-white/80 px-3 py-1 text-xs font-medium text-sky-800 backdrop-blur" data-testid="hero-badge">
            <Sparkles className="size-3.5" /> {site.hero_badge}
          </motion.span>
          <h1 className="mt-5 font-heading text-5xl leading-[1.1] tracking-tight text-slate-900 sm:text-7xl" data-testid="hero-title">
            {titleWords.map((w, i) => (
              <motion.span key={i} className={`inline-block pr-[0.25em] ${/LBSNAA/i.test(w) ? "text-sky-700" : ""}`}
                initial={{ opacity: 0, y: 30, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ delay: 0.6 + i * 0.08, duration: 0.6 }}>{w}</motion.span>
            ))}
          </h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }} className="mt-5 max-w-2xl text-lg text-slate-600" data-testid="hero-subtitle">
            {site.hero_subtitle}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4 }} className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/login" data-testid="hero-cta-start-test" className="rounded-full bg-emerald-600 px-7 py-3 text-base font-semibold text-white shadow-lg shadow-emerald-600/25 transition-transform hover:-translate-y-0.5 hover:bg-emerald-700">{site.cta_label}</Link>
            <Link to="/pyq-practice" data-testid="hero-cta-practice" className="rounded-full border border-sky-300 bg-white px-7 py-3 text-base font-semibold text-sky-700 transition-transform hover:-translate-y-0.5">Practice PYQs</Link>
          </motion.div>
        </div>

        <motion.div style={{ y: imgY, scale: imgScale }} className="relative z-0 mx-auto -mt-4 w-full max-w-6xl px-4">
          <img src={heroImg} alt="LBSNAA academy, Mussoorie" data-testid="hero-image"
            className="w-full rounded-t-[2.5rem] object-cover [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_80%,transparent)]" style={{ maxHeight: 520 }} />
        </motion.div>
        <motion.a href="#features" animate={{ y: [0, 8, 0] }} transition={{ duration: 1.8, repeat: Infinity }}
          className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center text-xs font-semibold uppercase tracking-[0.2em] text-slate-600" data-testid="hero-keep-scrolling">
          <ArrowDown className="size-5" /> Keep scrolling
        </motion.a>
      </section>

      <BannerCarousel banners={site.banners} />

      {site.stats.length > 0 && (
        <section className="mx-auto mt-16 grid max-w-7xl grid-cols-2 gap-6 px-4 text-center sm:px-8 lg:grid-cols-4" data-testid="landing-stats">
          {site.stats.map((s, i) => (
            <motion.div key={i} {...reveal} transition={{ ...reveal.transition, delay: i * 0.08 }} className="rounded-2xl border border-slate-200 bg-white py-8">
              <p className="font-mono text-3xl font-bold text-sky-700">{s.value}</p><p className="mt-1 text-sm text-slate-500">{s.label}</p>
            </motion.div>
          ))}
        </section>
      )}

      <section id="features" className="mx-auto max-w-7xl px-4 py-24 sm:px-8">
        <motion.div {...reveal}>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">100% Prelims & Mains prep with daily guidance</p>
          <h2 className="mt-3 max-w-2xl font-heading text-4xl tracking-tight sm:text-5xl">Habit discipline meets pattern intelligence.</h2>
        </motion.div>
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body, to }, i) => (
            <motion.div key={title} {...reveal} transition={{ ...reveal.transition, delay: (i % 3) * 0.1 }} className={i === 0 ? "lg:col-span-2" : ""}>
              <Link to={to} data-testid={`feature-${to.slice(1)}`}
                className="group block h-full rounded-3xl border border-slate-200/90 bg-white p-7 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_-16px_rgba(2,132,199,0.35)]">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-700 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110"><Icon className="size-6" /></span>
                <h3 className="mt-5 font-heading text-2xl">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{body}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {site.testimonials.length > 0 && (
        <section className="bg-white py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <motion.h2 {...reveal} className="text-center font-heading text-4xl tracking-tight">Aspirants who stopped guessing.</motion.h2>
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {site.testimonials.map((t, i) => (
                <motion.figure key={i} {...reveal} transition={{ ...reveal.transition, delay: i * 0.1 }} className="rounded-3xl border border-slate-200 bg-[#F8FAFC] p-7" data-testid={`testimonial-${i}`}>
                  <blockquote className="text-slate-700">“{t.quote}”</blockquote>
                  <figcaption className="mt-5 flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-full bg-sky-100 font-heading text-sky-700">{t.name[0]}</span>
                    <span><span className="block text-sm font-semibold">{t.name}</span><span className="block text-xs text-emerald-700">{t.air}</span></span>
                  </figcaption>
                </motion.figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="relative overflow-hidden bg-gradient-to-br from-sky-700 to-slate-900 py-24 text-center text-white">
        <motion.div {...reveal} className="relative mx-auto max-w-3xl px-4">
          <h2 className="font-heading text-4xl sm:text-5xl">Sheelam Param Bhushanam.</h2>
          <p className="mt-4 text-sky-100">Character is the highest ornament. Start building it — one target at a time.</p>
          <Link to="/login" data-testid="footer-cta" className="mt-8 inline-block rounded-full bg-emerald-500 px-8 py-3 font-semibold text-white transition-transform hover:-translate-y-0.5 hover:bg-emerald-600">{site.cta_label}</Link>
        </motion.div>
      </section>

      <footer className="border-t border-slate-200/80 bg-white py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 text-center sm:px-8">
          <Logo />
          <p className="max-w-xl text-xs leading-relaxed text-slate-400">KalamRobot is an independent study aid and is not affiliated with UPSC or LBSNAA.</p>
        </div>
      </footer>
    </div>
  );
}
