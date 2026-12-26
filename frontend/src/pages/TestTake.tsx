import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { AlertTriangle, CheckCircle2, Flag, Timer } from "lucide-react";
import { ApiError, apiGet, apiPost } from "@/lib/api";
import type { QuestionPublic, TestDetail, TestResult } from "@/lib/types";
import { PageLoader } from "@/components/AppShell";
import { useLang, withLang } from "@/lib/lang";
import Leaderboard from "@/components/Leaderboard";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export default function TestTake() {
  const { testId } = useParams<{ testId: string }>();
  const lang = useLang();

  const detail = useQuery({
    queryKey: ["tests", testId, lang],
    queryFn: () => apiGet<TestDetail>(withLang(`/tests/${testId}`, lang)),
  });

  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [marked, setMarked] = useState<Set<string>>(new Set());
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);
  const submittedRef = useRef(false);

  const questions: QuestionPublic[] = detail.data?.questions ?? [];
  const q = questions[current];

  const submit = useMutation({
    mutationFn: () => apiPost<TestResult>(`/tests/${testId}/submit`, { answers }),
    onSuccess: (res) => {
      submittedRef.current = true;
      setResult(res);
      toast.success(`Submitted — ${res.correct} correct, ${res.wrong} wrong`);
      window.scrollTo({ top: 0 });
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 401) toast.error("Sign in to submit tests");
      else toast.error("Submission failed — check your connection and retry");
    },
  });

  // Timer starts when the paper loads; auto-submits at zero.
  useEffect(() => {
    if (detail.data && secondsLeft === null && !result) {
      setSecondsLeft(detail.data.test.duration_mins * 60);
    }
  }, [detail.data, secondsLeft, result]);

  useEffect(() => {
    if (secondsLeft === null || result) return;
    if (secondsLeft <= 0) {
      if (!submittedRef.current && !submit.isPending) submit.mutate();
      return;
    }
    const id = setInterval(() => setSecondsLeft((s) => (s === null ? s : s - 1)), 1000);
    return () => clearInterval(id);
  }, [secondsLeft, result]); // eslint-disable-line react-hooks/exhaustive-deps

  const timeLabel = useMemo(() => {
    if (secondsLeft === null) return "--:--";
    const m = Math.floor(secondsLeft / 60);
    const s = secondsLeft % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }, [secondsLeft]);

  if (detail.isLoading) return <PageLoader label="Setting the paper" />;

  if (detail.isError || !detail.data) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center" data-testid="test-not-found">
        <p className="font-heading text-xl">This test could not load.</p>
        <Link to="/test-series" className="mt-4 inline-block rounded-full bg-sky-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-700">
          Back to Test Series
        </Link>
      </div>
    );
  }

  // ---- Result view ----
  if (result) {
    return (
      <div className="space-y-8" data-testid="test-result-view">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-8 text-center shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06)]">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">{result.test_title}</p>
          <p className="mt-4 font-mono text-6xl font-bold tracking-tight text-sky-700" data-testid="result-score">
            {result.score}
            <span className="text-2xl text-slate-400"> / {result.max_score}</span>
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm">
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 font-semibold text-emerald-700">
              {result.correct} correct
            </span>
            <span className="rounded-full border border-rose-200 bg-rose-50 px-4 py-1.5 font-semibold text-rose-700">
              {result.wrong} wrong
            </span>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 font-semibold text-slate-600">
              {result.unattempted} unattempted
            </span>
            <span className="rounded-full border border-sky-200 bg-sky-50 px-4 py-1.5 font-semibold text-sky-700">
              {result.accuracy}% accuracy
            </span>
          </div>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/test-series"
              data-testid="result-back-button"
              className="rounded-full border border-slate-300 px-5 py-2 text-sm font-medium text-slate-600 hover:border-slate-400"
            >
              Back to Test Series
            </Link>
            <button
              data-testid="result-retake-button"
              onClick={() => window.location.reload()}
              className="rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Retake Test
            </button>
          </div>
        </div>

        <Leaderboard testId={result.test_id} rank={result.rank} participants={result.participants} percentile={result.percentile} />

        <section className="space-y-4" data-testid="result-review">
          <h2 className="font-heading text-2xl text-slate-900">Solutions & Review</h2>
          {result.review.map((r, idx) => (
            <article
              key={r.question.id}
              className={cn(
                "rounded-2xl border bg-white p-6",
                r.correct ? "border-emerald-200" : r.selected ? "border-rose-200" : "border-slate-200",
              )}
              data-testid={`review-item-${idx}`}
            >
              <div className="flex items-center gap-2 text-xs">
                <span className="font-mono font-bold text-slate-400">Q{idx + 1}</span>
                <span className="rounded-full border border-slate-200 px-2 py-0.5 text-slate-600">{r.question.subject}</span>
                {r.correct ? (
                  <span className="flex items-center gap-1 font-semibold text-emerald-700"><CheckCircle2 className="size-4" /> Correct</span>
                ) : r.selected ? (
                  <span className="flex items-center gap-1 font-semibold text-rose-600"><AlertTriangle className="size-4" /> Wrong — you marked {r.selected}</span>
                ) : (
                  <span className="font-semibold text-slate-500">Unattempted</span>
                )}
              </div>
              <p className="mt-3 whitespace-pre-line text-[15px] font-medium leading-relaxed text-slate-900">{r.question.question_text}</p>
              <p className="mt-3 text-sm text-emerald-700">
                Correct answer: <b>{r.question.answer_key}. {r.question.options.find((o) => o.key === r.question.answer_key)?.text}</b>
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{r.question.explanation}</p>
              {r.question.trap_note && (
                <p className="mt-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Examiner's lens: {r.question.trap_note}</p>
              )}
            </article>
          ))}
        </section>
      </div>
    );
  }

  // ---- Taking view ----
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12" data-testid="test-take-page">
      <div className="lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">{detail.data.test.subject}</p>
            <h1 className="mt-1 font-heading text-2xl tracking-tight text-slate-900">{detail.data.test.title}</h1>
          </div>
          <span
            className={cn(
              "flex items-center gap-1.5 rounded-full px-4 py-1.5 font-mono text-lg font-bold",
              secondsLeft !== null && secondsLeft < 60 ? "bg-rose-100 text-rose-700" : "bg-sky-50 text-sky-700",
            )}
            data-testid="test-timer"
            role="timer"
            aria-label={`${timeLabel} remaining`}
          >
            <Timer className="size-4" /> {timeLabel}
          </span>
        </div>

        {q && (
          <div className="mt-6 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06)] sm:p-8" data-testid="test-question-card">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-slate-900 px-2.5 py-1 font-mono font-bold text-white" data-testid="test-question-counter">
                Question {current + 1} of {questions.length}
              </span>
              <span className="rounded-full border border-slate-200 px-2.5 py-1 text-slate-600">{q.subject}</span>
              {q.exam && <span className="rounded-full border border-slate-200 px-2.5 py-1 text-slate-600">{q.exam}</span>}
            </div>
            <p className="mt-5 whitespace-pre-line text-lg font-medium leading-relaxed text-slate-900" data-testid="test-question-text">
              {q.question_text}
            </p>
            {q.image_url && <img src={q.image_url} alt="Question figure" data-testid="test-question-image" className="mt-4 max-h-80 rounded-xl border border-slate-200 object-contain" />}
            <div className="mt-5 flex flex-col gap-3">
              {q.options.map((o) => {
                const picked = answers[q.id] === o.key;
                return (
                  <button
                    key={o.key}
                    data-testid={`test-option-${o.key.toLowerCase()}`}
                    onClick={() => setAnswers((a) => ({ ...a, [q.id]: o.key }))}
                    className={cn(
                      "flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-[15px] transition-all duration-150 hover:border-sky-300 hover:shadow-sm",
                      picked && "border-sky-500 bg-sky-50 ring-1 ring-sky-400",
                    )}
                  >
                    <span className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-bold",
                      picked ? "border-sky-500 bg-sky-600 text-white" : "border-slate-300 text-slate-600",
                    )}>
                      {o.key}
                    </span>
                    <span className="text-slate-800">{o.text}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
              <Button
                data-testid="test-save-next-button"
                className="rounded-full bg-sky-600 hover:bg-sky-700"
                onClick={() => setCurrent((i) => Math.min(questions.length - 1, i + 1))}
                disabled={current === questions.length - 1}
              >
                Save & Next
              </Button>
              <Button
                data-testid="test-clear-button"
                variant="outline"
                className="rounded-full"
                onClick={() => setAnswers((a) => {
                  const copy = { ...a };
                  delete copy[q.id];
                  return copy;
                })}
              >
                Clear Response
              </Button>
              <Button
                data-testid="test-mark-button"
                variant="outline"
                className={cn("rounded-full border-amber-300 text-amber-700", marked.has(q.id) && "bg-amber-50")}
                onClick={() => setMarked((m) => {
                  const copy = new Set(m);
                  if (copy.has(q.id)) copy.delete(q.id);
                  else copy.add(q.id);
                  return copy;
                })}
              >
                <Flag className="size-4" /> {marked.has(q.id) ? "Marked" : "Mark for Review"}
              </Button>
              <Button
                data-testid="test-submit-button"
                className="ml-auto rounded-full bg-emerald-600 hover:bg-emerald-700"
                onClick={() => setConfirmOpen(true)}
              >
                Submit Test
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Palette */}
      <aside className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06)] lg:sticky lg:top-24 lg:col-span-4" data-testid="test-palette-panel">
        <h2 className="font-heading text-xl text-slate-900">Question Palette</h2>
        <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
          <span className="flex items-center gap-1"><span className="size-3 rounded border border-emerald-500 bg-emerald-400" /> Answered</span>
          <span className="flex items-center gap-1"><span className="size-3 rounded border border-amber-400 bg-amber-200" /> Marked</span>
          <span className="flex items-center gap-1"><span className="size-3 rounded border border-sky-500 bg-sky-300" /> Current</span>
          <span className="flex items-center gap-1"><span className="size-3 rounded border border-slate-300 bg-white" /> Unanswered</span>
        </div>
        <div className="mt-5 grid grid-cols-5 gap-2" data-testid="test-palette-grid">
          {questions.map((qq, idx) => {
            const isCurrent = idx === current;
            const isMarked = marked.has(qq.id);
            const isAnswered = !!answers[qq.id];
            return (
              <button
                key={qq.id}
                data-testid={`test-palette-item-${idx + 1}`}
                onClick={() => setCurrent(idx)}
                className={cn(
                  "flex size-10 items-center justify-center rounded-lg border font-mono text-sm font-bold transition-colors",
                  isCurrent && "ring-2 ring-sky-500 ring-offset-1",
                  isMarked ? "border-amber-400 bg-amber-200 text-amber-900"
                    : isAnswered ? "border-emerald-500 bg-emerald-400 text-white"
                    : "border-slate-300 bg-white text-slate-600",
                )}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
        <p className="mt-4 text-sm text-slate-500" data-testid="palette-progress">
          {answeredCount}/{questions.length} answered · {marked.size} marked
        </p>
        <Button
          data-testid="palette-submit-button"
          className="mt-4 w-full rounded-full bg-emerald-600 hover:bg-emerald-700"
          onClick={() => setConfirmOpen(true)}
        >
          Submit Test
        </Button>
      </aside>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent data-testid="test-submit-dialog">
          <DialogHeader>
            <DialogTitle className="font-heading">Submit the test?</DialogTitle>
            <DialogDescription>
              You answered {answeredCount} of {questions.length} questions. The timer will keep running otherwise —
              negative marking applies (−{detail.data.test.negative} per wrong answer).
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" data-testid="test-submit-cancel" onClick={() => setConfirmOpen(false)}>Keep writing</Button>
            <Button
              data-testid="test-submit-confirm"
              className="rounded-full bg-emerald-600 hover:bg-emerald-700"
              disabled={submit.isPending}
              onClick={() => submit.mutate()}
            >
              {submit.isPending ? "Submitting…" : "Submit now"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
