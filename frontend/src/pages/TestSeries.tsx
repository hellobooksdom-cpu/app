import { useMe } from "@/hooks/useMe";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Clock, Layers, Lock, Play, Star, Trophy } from "lucide-react";
import { apiGet } from "@/lib/api";
import type { TestAttemptOut, TestSeriesOut } from "@/lib/types";
import { PageLoader } from "@/components/AppShell";

const KIND_LABEL: Record<string, string> = {
  sectional: "Sectional",
  full: "Full Length Mock",
  pyq: "PYQ Simulator",
};

export default function TestSeries() {
  const tests = useQuery({ queryKey: ["tests"], queryFn: () => apiGet<TestSeriesOut[]>("/tests") });
  const { data: meUser } = useMe();
  const attempts = useQuery({
    queryKey: ["tests", "my-attempts"],
    queryFn: () => apiGet<TestAttemptOut[]>("/tests/my-attempts"),
    retry: false,
    enabled: !!meUser,
  });

  return (
    <div className="space-y-8" data-testid="test-series-page">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">Reinforcement Test Series</p>
        <h1 className="mt-2 font-heading text-4xl tracking-tight text-slate-900">Tests that don't just score.</h1>
        <p className="mt-1 text-sm text-slate-500">
          Negative marking, a live question palette, and a diagnostic review of every answer.
        </p>
      </div>

      {tests.isLoading && <PageLoader label="Loading the catalogue" />}

      {tests.isError && (
        <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500" data-testid="tests-error">
          The catalogue could not load — refresh in a moment.
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {tests.data?.map((t) => (
          <article
            key={t.id}
            data-testid={`test-card-${t.id}`}
            className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_-8px_rgba(15,23,42,0.1)]"
          >
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-800">
                {KIND_LABEL[t.kind] ?? t.kind}
              </span>
              <span className="rounded-full border border-slate-200 px-2.5 py-1 text-xs text-slate-600">{t.subject}</span>
            </div>
            <h2 className="mt-4 font-heading text-xl leading-snug text-slate-900">{t.title}</h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{t.description}</p>
            <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1"><Layers className="size-3.5" /> {t.question_count} Qs</span>
              <span className="flex items-center gap-1"><Clock className="size-3.5" /> {t.duration_mins} mins</span>
              <span className="flex items-center gap-1"><Star className="size-3.5" /> {t.marks_per_q}/q · −{t.negative}</span>
            </div>
            {t.locked ? (
              <Link to="/courses" data-testid={`test-locked-${t.id}`}
                className="mt-5 flex items-center justify-center gap-2 rounded-full bg-amber-400 py-2.5 text-sm font-bold text-slate-900 transition-colors hover:bg-amber-500">
                <Lock className="size-4" /> Unlock with course
              </Link>
            ) : (
            <Link
              to={`/test-series/${t.id}`}
              data-testid={`test-start-${t.id}`}
              className="mt-5 flex items-center justify-center gap-2 rounded-full bg-sky-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700"
            >
              <Play className="size-4" /> Start Timed Test
            </Link>
            )}
          </article>
        ))}
      </div>

      {/* Past attempts */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06)] sm:p-8" data-testid="my-attempts-section">
        <h2 className="flex items-center gap-2 font-heading text-2xl text-slate-900">
          <Trophy className="size-5 text-amber-500" /> Your Past Attempts
        </h2>
        {(attempts.isError || meUser === null) && (
          <p className="mt-4 text-sm text-slate-500">Sign in to see your attempt history.</p>
        )}
        {attempts.data && (
          attempts.data.length === 0 ? (
            <p className="mt-4 text-sm text-slate-400">No attempts yet — your first diagnostic awaits above.</p>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wider text-slate-400">
                    <th className="py-2 pr-4">Test</th>
                    <th className="py-2 pr-4">Score</th>
                    <th className="py-2 pr-4">Correct</th>
                    <th className="py-2 pr-4">Wrong</th>
                    <th className="py-2 pr-4">Date</th>
                  </tr>
                </thead>
                <tbody data-testid="my-attempts-table">
                  {attempts.data.map((a) => (
                    <tr key={a.id} className="border-b border-slate-100" data-testid={`attempt-row-${a.id}`}>
                      <td className="py-3 pr-4 font-medium text-slate-800">{a.test_title}</td>
                      <td className="py-3 pr-4 font-mono font-bold text-sky-700">{a.score}/{a.max_score}</td>
                      <td className="py-3 pr-4 text-emerald-700">{a.correct}</td>
                      <td className="py-3 pr-4 text-rose-600">{a.wrong}</td>
                      <td className="py-3 pr-4 text-slate-500">{new Date(a.submitted_at).toLocaleDateString("en-IN")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </section>
    </div>
  );
}
