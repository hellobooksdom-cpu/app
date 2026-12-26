import { useQuery } from "@tanstack/react-query";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, PolarAngleAxis, PolarGrid, Radar, RadarChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { apiGet } from "@/lib/api";
import type { Bucket, StudentAnalytics } from "@/lib/types";
import { PageLoader } from "@/components/AppShell";
import RevisionButton from "@/components/RevisionButton";

const card = "rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06)]";

function Bars({ data, testid }: { data: Bucket[]; testid: string }) {
  if (data.length === 0) return <p className="text-sm text-slate-400">No attempts yet.</p>;
  return (
    <div className="space-y-3" data-testid={testid}>
      {data.map((b) => (
        <div key={b.label}>
          <div className="flex justify-between text-sm"><span className="text-slate-700">{b.label}</span>
            <span className={`font-mono text-xs font-bold ${b.accuracy >= 60 ? "text-emerald-700" : "text-rose-600"}`}>{b.accuracy}% · {b.correct}/{b.attempted}</span></div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${b.accuracy >= 60 ? "bg-emerald-500" : "bg-rose-400"}`} style={{ width: `${b.accuracy}%` }} /></div>
        </div>
      ))}
    </div>
  );
}

export default function Analytics() {
  const { data, isLoading, isError } = useQuery({ queryKey: ["analytics", "me"], queryFn: () => apiGet<StudentAnalytics>("/analytics/me") });
  if (isLoading) return <PageLoader label="Analysing your preparation" />;
  if (isError || !data) return <p className={card + " text-center text-sm text-slate-500"} data-testid="analytics-error">Analytics could not load — sign in and refresh.</p>;

  const tiles: [string, string | number][] = [
    ["Accuracy", `${data.accuracy}%`], ["MCQs attempted", data.total_attempts], ["Percentile (XP)", `${data.percentile}th`],
    ["Day streak", data.streak], ["Tests taken", data.tests_taken], ["Mains written", data.mains_written],
    ["Avg mains band", data.avg_band || "—"], ["CA articles read", data.ca_read],
  ];

  return (
    <div className="space-y-6" data-testid="analytics-page">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">Performance Analytics</p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-heading text-4xl tracking-tight text-slate-900">Know exactly where marks leak.</h1>
          <RevisionButton />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {tiles.map(([l, v]) => (
          <div key={l} className={card} data-testid={`analytics-tile-${l.toLowerCase().replace(/[^a-z]+/g, "-")}`}>
            <p className="font-mono text-3xl font-bold text-sky-700">{v}</p><p className="mt-1 text-xs text-slate-500">{l}</p>
          </div>
        ))}
      </div>

      <div className={card}>
        <h2 className="font-heading text-2xl">30-day practice volume</h2>
        <div className="mt-4 h-60">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.daily}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#64748B" }} axisLine={false} tickLine={false} interval={3} />
              <Tooltip /><Area dataKey="value" name="Attempts" stroke="#0284C7" fill="#BAE6FD" />
              <Area dataKey="max" name="Correct" stroke="#10B981" fill="#A7F3D0" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className={card}><h2 className="font-heading text-2xl">By subject</h2><div className="mt-4"><Bars data={data.by_subject} testid="analytics-by-subject" /></div></div>
        <div className={card}><h2 className="font-heading text-2xl">Weakest topics — revise these</h2><div className="mt-4"><Bars data={data.weak_topics} testid="analytics-weak-topics" /></div></div>
        <div className={card}><h2 className="font-heading text-2xl">By difficulty</h2><div className="mt-4"><Bars data={data.by_difficulty} testid="analytics-by-difficulty" /></div></div>
        <div className={card}><h2 className="font-heading text-2xl">By PYQ year</h2>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.by_year}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} /><YAxis hide domain={[0, 100]} />
                <Tooltip formatter={(v: number) => [`${v}%`, "Accuracy"]} /><Bar dataKey="accuracy" fill="#0284C7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className={card}><h2 className="font-heading text-2xl">Test score trend</h2>
          {data.test_trend.length === 0 ? <p className="mt-4 text-sm text-slate-400">Take a test to see your trend.</p> : (
            <div className="mt-4 h-56"><ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.test_trend}><CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#64748B" }} /><Tooltip />
                <Line dataKey="value" name="Score" stroke="#0284C7" strokeWidth={2} /><Line dataKey="max" name="Max" stroke="#CBD5E1" strokeDasharray="4 4" />
              </LineChart></ResponsiveContainer></div>
          )}
        </div>
        <div className={card}><h2 className="font-heading text-2xl">Mains rubric profile</h2>
          {data.rubric_avg.length === 0 ? <p className="mt-4 text-sm text-slate-400">Get an answer evaluated to see your writing profile.</p> : (
            <div className="mt-4 h-64"><ResponsiveContainer width="100%" height="100%">
              <RadarChart data={data.rubric_avg.map((r) => ({ ...r, label: r.label.split(" ")[0] }))}><PolarGrid />
                <PolarAngleAxis dataKey="label" tick={{ fontSize: 10, fill: "#475569" }} />
                <Radar dataKey="value" name="Avg /10" stroke="#10B981" fill="#10B981" fillOpacity={0.35} /><Tooltip />
              </RadarChart></ResponsiveContainer></div>
          )}
        </div>
      </div>
    </div>
  );
}
