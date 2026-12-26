import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  BookOpenCheck,
  CalendarClock,
  Flame,
  MessageCircle,
  Newspaper,
  PenLine,
  Zap,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { apiGet } from "@/lib/api";
import type { DashboardOut } from "@/lib/types";
import { PageLoader } from "@/components/AppShell";
import RevisionButton from "@/components/RevisionButton";

const QUICK_ACTIONS = [
  { to: "/pyq-practice", label: "Practice PYQs", hint: "Keep the streak alive", icon: BookOpenCheck, testid: "quick-action-pyq" },
  { to: "/current-affairs", label: "Today's CA", hint: "Priority-filtered news", icon: Newspaper, testid: "quick-action-ca" },
  { to: "/mains-evaluator", label: "Write Mains", hint: "AI rubric in 60 seconds", icon: PenLine, testid: "quick-action-mains" },
  { to: "/ai-mentor", label: "Ask your AI mentor", hint: "Plans, concepts, motivation", icon: MessageCircle, testid: "quick-action-mentor" },
];

function greeting(name: string) {
  const h = new Date().getHours();
  if (h < 12) return `Good morning, ${name}`;
  if (h < 17) return `Good afternoon, ${name}`;
  return `Good evening, ${name}`;
}

export default function Dashboard() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => apiGet<DashboardOut>("/dashboard"),
    refetchOnWindowFocus: true,
  });

  if (isLoading) return <PageLoader label="Loading your command centre" />;
  if (isError || !data) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center" data-testid="dashboard-error">
        <p className="font-heading text-xl">Could not load your dashboard.</p>
        <p className="mt-2 text-sm text-slate-500">Check your connection and refresh — your streak is safe.</p>
      </div>
    );
  }

  const firstName = data.user.name.split(" ")[0];
  const doneCount = data.targets.filter((t) => t.done >= t.target).length;

  return (
    <div className="space-y-8" data-testid="dashboard-page">
      {/* Greeting row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">
            {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
          </p>
          <h1 className="mt-2 font-heading text-4xl tracking-tight text-slate-900" data-testid="dashboard-greeting">
            {greeting(firstName)}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-sm font-semibold text-amber-700" data-testid="dashboard-streak">
            <Flame className="size-4" /> {data.user.streak_count}-day streak
          </span>
          <span className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700" data-testid="dashboard-xp">
            <Zap className="size-4" /> {data.user.xp.toLocaleString("en-IN")} XP
          </span>
          <span className="flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1.5 text-sm font-semibold text-sky-700" data-testid="dashboard-countdown">
            <CalendarClock className="size-4" /> Prelims {data.exam_date.slice(0, 4)}: {data.days_to_exam} days left
          </span>
        </div>
      </div>

      {/* Daily targets */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06)] sm:p-8" data-testid="daily-targets-card">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-2xl text-slate-900">Today's Targets</h2>
            <p className="mt-1 text-sm text-slate-500">
              {doneCount === data.targets.length
                ? "All done — the streak grows. Come back tomorrow with the same fire."
                : `${data.targets.length - doneCount} of ${data.targets.length} targets remain.`}
            </p>
          </div>
          <div className="relative size-16" aria-label={`${doneCount}/${data.targets.length} targets done`}>
            <svg viewBox="0 0 36 36" className="size-16 -rotate-90">
              <circle cx="18" cy="18" r="15.5" fill="none" stroke="#E2E8F0" strokeWidth="4" />
              <circle
                cx="18" cy="18" r="15.5" fill="none" stroke="#0284C7" strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={`${(doneCount / data.targets.length) * 97.4} 97.4`}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center font-mono text-sm font-bold text-slate-700">
              {doneCount}/{data.targets.length}
            </span>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {data.targets.map((t) => {
            const done = t.done >= t.target;
            const href = t.key === "ca" ? "/current-affairs" : t.key === "mcq" ? "/pyq-practice" : "/mains-evaluator";
            return (
              <Link
                key={t.key}
                to={href}
                data-testid={`daily-target-${t.key}`}
                className={`rounded-xl border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                  done ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-[#F8FAFC]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-800">{t.label}</p>
                  <span className={`font-mono text-xs font-bold ${done ? "text-emerald-700" : "text-slate-500"}`}>
                    {t.done}/{t.target}
                  </span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full transition-all ${done ? "bg-emerald-500" : "bg-sky-500"}`}
                    style={{ width: `${Math.min(100, (t.done / Math.max(1, t.target)) * 100)}%` }}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Weekly momentum + subject mastery */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06)] lg:col-span-7" data-testid="weekly-momentum-card">
          <h2 className="font-heading text-2xl text-slate-900">Weekly Momentum</h2>
          <p className="mt-1 text-sm text-slate-500">Attempts vs correct answers, last 7 days</p>
          <div className="mt-6 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.weekly} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={(v: string) => v.slice(5)}
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: number, name: string) => [value, name === "attempts" ? "Attempts" : "Correct"]}
                  labelFormatter={(label: string) => `Date: ${label}`}
                  contentStyle={{ borderRadius: 12, borderColor: "#E2E8F0", fontSize: 12 }}
                />
                <Bar dataKey="attempts" fill="#BAE6FD" radius={[6, 6, 0, 0]} maxBarSize={22} />
                <Bar dataKey="correct" fill="#0284C7" radius={[6, 6, 0, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06)] lg:col-span-5" data-testid="subject-mastery-card">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-2xl text-slate-900">Subject Mastery</h2>
            <RevisionButton className="px-3 py-1.5 text-xs" />
          </div>
          <p className="mt-1 text-sm text-slate-500">Accuracy from your practice attempts</p>
          <div className="mt-6 space-y-4">
            {data.subjects.length === 0 && (
              <p className="text-sm text-slate-400">Attempt a few PYQs and your mastery map appears here.</p>
            )}
            {data.subjects.map((s) => (
              <div key={s.subject} data-testid={`subject-stat-${s.subject.toLowerCase().replace(/[^a-z]+/g, "-")}`}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">{s.subject}</span>
                  <span className={`font-mono text-xs font-bold ${s.accuracy >= 60 ? "text-emerald-700" : "text-rose-600"}`}>
                    {s.accuracy}% · {s.correct}/{s.attempted}
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${s.accuracy >= 60 ? "bg-emerald-500" : "bg-rose-400"}`}
                    style={{ width: `${s.accuracy}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Quick actions */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" data-testid="quick-actions">
        {QUICK_ACTIONS.map(({ to, label, hint, icon: Icon, testid }) => (
          <Link
            key={testid}
            to={to}
            data-testid={testid}
            className="group rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_-8px_rgba(15,23,42,0.1)]"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <Icon className="size-5" />
            </span>
            <p className="mt-3 font-semibold text-slate-900 group-hover:text-sky-700">{label}</p>
            <p className="text-xs text-slate-500">{hint}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
