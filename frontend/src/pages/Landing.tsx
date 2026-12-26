import { Link } from "react-router-dom";
import {
  BookOpenCheck,
  BrainCircuit,
  CalendarCheck,
  Flame,
  Newspaper,
  PenLine,
  Sparkles,
  Target,
} from "lucide-react";
import { Logo } from "@/components/AppShell";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const FEATURES = [
  {
    icon: CalendarCheck,
    title: "Daily Targets & Streaks",
    body: "A disciplined habit loop — read the day's current affairs, attempt 10 PYQs, write one GS answer. Your streak keeps the promise alive.",
    testid: "feature-daily-targets",
  },
  {
    icon: PenLine,
    title: "60-Second Mains Evaluation",
    body: "Submit a GS answer, get a 7-point rubric x-ray — hook, thesis, institutional backing, current affairs, structure, language, conclusion.",
    testid: "feature-mains-evaluation",
  },
  {
    icon: BrainCircuit,
    title: "AI Examiner",
    body: "Frame fresh UPSC-style MCQs from any topic — statement, assertion-reasoning, or elimination-resistant — with the trap engineered in and explained.",
    testid: "feature-ai-examiner",
  },
  {
    icon: Newspaper,
    title: "Priority Current Affairs",
    body: "The day's news filtered by UPSC yield — must-read, important, useful — each with a linked MCQ and mains-ready key points.",
    testid: "feature-current-affairs",
  },
  {
    icon: BookOpenCheck,
    title: "PYQ Practice Arena",
    body: "15+ years of PYQs with examiner's lens: why the trap option kills, how aspirants answered, and the source to read next.",
    testid: "feature-pyq-arena",
  },
  {
    icon: Target,
    title: "Timed Test Series",
    body: "Sectionals and full mocks with negative marking, a live question palette, and a diagnostic review of every answer.",
    testid: "feature-test-series",
  },
];

const RUBRIC = [
  { label: "Hook & Intro", score: 8 },
  { label: "Core Thesis & Direct Answer", score: 6 },
  { label: "Institutional & Constitutional Backing", score: 7 },
  { label: "Current Affairs & Case Examples", score: 5 },
  { label: "Structural Flow & Headings", score: 8 },
  { label: "Language & Tone", score: 7 },
  { label: "Forward-looking Conclusion", score: 6 },
];

export default function Landing() {
  return (
    <div className="min-h-svh bg-[#F8FAFC] text-slate-900">
      {/* Nav */}
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-xl sm:px-8">
        <Logo />
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            data-testid="landing-nav-login"
            className="text-sm font-semibold text-slate-600 transition-colors hover:text-sky-700"
          >
            Login
          </Link>
          <Link
            to="/login"
            data-testid="landing-nav-get-started"
            className="rounded-full bg-sky-600 px-4 py-1.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-sky-700"
          >
            Get Started Free
          </Link>
        </div>
      </header>

      {/* Hero — SuperKalam style: sky tint, serif display, LBSNAA promise */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F0F9FF] via-[#F8FAFC] to-[#F8FAFC]">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: "radial-gradient(#BAE6FD 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-16 sm:px-8 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-800">
              <Sparkles className="size-3.5" /> Trusted by 45,000+ CSE aspirants
            </span>
            <h1 className="mt-5 font-heading text-5xl leading-[1.12] tracking-tight text-slate-900 sm:text-6xl">
              Your Journey to <span className="text-sky-700">LBSNAA</span> Starts Today
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
              Your personal AI mentor for UPSC — daily current affairs, PYQ patterns from 15+ years
              of papers, AI-evaluated mains answers, and a mentor that never sleeps. Discipline of
              SuperKalam, pattern intelligence of ExamRobot — in one place.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/login"
                data-testid="hero-cta-start-test"
                className={cn(buttonVariants({ size: "lg" }), "rounded-full bg-emerald-600 hover:bg-emerald-700")}
              >
                Start Free AI Diagnostic
              </Link>
              <Link
                to="/pyq-practice"
                data-testid="hero-cta-practice"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "rounded-full border-sky-300 bg-white")}
              >
                Practice PYQs
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-6 text-sm text-slate-500">
              <span className="flex items-center gap-1.5">
                <Flame className="size-4 text-amber-500" /> <b className="font-mono text-slate-900">6 Lakh+</b>&nbsp;MCQs practised last month
              </span>
              <span>
                <b className="font-mono text-slate-900">60 sec</b>&nbsp;to a rubric-scored answer
              </span>
            </div>
          </div>
          <div className="relative">
            <div className="overflow-hidden rounded-3xl border border-slate-200 shadow-[0_24px_60px_-24px_rgba(2,132,199,0.35)]">
              <img
                src="https://images.pexels.com/photos/40047423/pexels-photo-40047423.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
                alt="Mist-covered hills reminiscent of the LBSNAA academy at Mussoorie"
                className="h-[420px] w-full object-cover"
                data-testid="hero-image"
              />
            </div>
            <div className="absolute -bottom-6 -left-2 rounded-2xl border border-slate-200 bg-white/95 px-5 py-4 shadow-lg backdrop-blur sm:left-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sky-700">Today's Target</p>
              <p className="mt-1 text-sm font-medium text-slate-700">3 CA reads · 10 PYQs · 1 Mains answer</p>
              <p className="mt-1 text-xs text-emerald-700">Sheelam Param Bhushanam</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="border-y border-slate-200/80 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 text-center sm:px-8 lg:grid-cols-4">
          {[
            ["15+ yrs", "of PYQ patterns decoded"],
            ["46+", "curated UPSC MCQs live"],
            ["7-point", "AI mains rubric"],
            ["1 place", "for habits + patterns"],
          ].map(([big, small]) => (
            <div key={small}>
              <p className="font-mono text-3xl font-bold tracking-tight text-sky-700">{big}</p>
              <p className="mt-1 text-sm text-slate-500">{small}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature bento */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">One Platform, Both Engines</p>
        <h2 className="mt-3 max-w-2xl font-heading text-4xl tracking-tight text-slate-900">
          Habit discipline meets pattern intelligence.
        </h2>
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body, testid }) => (
            <div
              key={testid}
              data-testid={testid}
              className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_-8px_rgba(15,23,42,0.1)]"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-4 font-heading text-xl text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Rubric teaser */}
      <section className="bg-white py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-8 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">The 7-Point Rubric</p>
            <h2 className="mt-3 font-heading text-4xl tracking-tight text-slate-900">
              Not "write better" — exactly what to add.
            </h2>
            <p className="mt-4 text-slate-600">
              Every mains answer is x-rayed against how high-scoring scripts are written. You see the
              band you're in, the leaks, and an upgrade plan ranked by impact — hooks to steal,
              cases to cite, conclusions that land.
            </p>
            <Link
              to="/login"
              data-testid="rubric-teaser-cta"
              className={cn(buttonVariants({ variant: "outline" }), "mt-6 rounded-full border-sky-300")}
            >
              Try the Mains Evaluator
            </Link>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-8" data-testid="rubric-teaser">
            <div className="mb-6 flex items-end justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Projected Band</span>
              <span className="font-mono text-3xl font-bold text-sky-700">6.5<span className="text-base text-slate-400">/10</span></span>
            </div>
            <div className="space-y-3">
              {RUBRIC.map((r) => (
                <div key={r.label} className="flex items-center gap-3 text-sm">
                  <span className="w-56 shrink-0 text-slate-600">{r.label}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full rounded-full bg-sky-500" style={{ width: `${r.score * 10}%` }} />
                  </div>
                  <span className="w-8 text-right font-mono text-slate-500">{r.score}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-8">
        <h2 className="text-center font-heading text-4xl tracking-tight text-slate-900">
          Aspirants who stopped guessing.
        </h2>
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            { name: "Priya M.", air: "AIR 312, CSE 2025", quote: "The evaluator told me my conclusions were flat. Three mocks later, my GS-2 band went from 4 to 7." },
            { name: "Rahul S.", air: "Interview, CSE 2024", quote: "The examiner's lens on PYQs — why the trap option exists — changed how I read questions." },
            { name: "Ankita R.", air: "Prelims cleared 2025", quote: "The daily target checklist is the first thing I have actually followed for 200 days straight." },
          ].map((t) => (
            <figure
              key={t.name}
              className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06)]"
              data-testid={`testimonial-${t.name.split(" ")[0].toLowerCase()}`}
            >
              <blockquote className="text-sm leading-relaxed text-slate-700">“{t.quote}”</blockquote>
              <figcaption className="mt-4 flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-sky-100 font-heading text-sky-700">
                  {t.name[0]}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-slate-900">{t.name}</span>
                  <span className="block text-xs text-emerald-700">{t.air}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 text-center sm:px-8">
          <Logo />
          <p className="max-w-xl text-xs leading-relaxed text-slate-400">
            Prelims PYQ archive · GS-1 to GS-4 Mains guides · Current affairs carta · AI examiner.
            KalamRobot is an independent study aid and is not affiliated with UPSC or LBSNAA.
          </p>
        </div>
      </footer>
    </div>
  );
}
