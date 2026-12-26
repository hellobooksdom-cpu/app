import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { BookOpen, CalendarDays, ChevronDown, Newspaper } from "lucide-react";
import { ApiError, apiGet, apiPost } from "@/lib/api";
import type { AttemptResult, CurrentAffair, CurrentAffairDetail, CAPriority } from "@/lib/types";
import Mcq from "@/components/Mcq";
import { MediaView } from "@/components/Media";
import { PageLoader } from "@/components/AppShell";
import { cn } from "@/lib/utils";

const PRIORITIES: { value: CAPriority | "all"; label: string; testid: string }[] = [
  { value: "all", label: "All", testid: "ca-filter-all" },
  { value: "must_read", label: "🔥 Must Read", testid: "ca-filter-must-read" },
  { value: "important", label: "Important", testid: "ca-filter-important" },
  { value: "useful", label: "Useful", testid: "ca-filter-useful" },
  { value: "low", label: "Low Priority", testid: "ca-filter-low" },
];

const PRIORITY_STYLE: Record<CAPriority, string> = {
  must_read: "border-rose-200 bg-rose-50 text-rose-800",
  important: "border-amber-200 bg-amber-50 text-amber-800",
  useful: "border-sky-200 bg-sky-50 text-sky-800",
  low: "border-slate-200 bg-slate-50 text-slate-600",
};

export default function CurrentAffairs() {
  const [priority, setPriority] = useState<CAPriority | "all">("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const list = useQuery({
    queryKey: ["current-affairs", priority],
    queryFn: () =>
      apiGet<CurrentAffair[]>(
        priority === "all" ? "/current-affairs" : `/current-affairs?priority=${priority}`,
      ),
  });

  const detail = useQuery({
    queryKey: ["current-affairs", "detail", openId],
    queryFn: () => apiGet<CurrentAffairDetail>(`/current-affairs/${openId}`),
    enabled: openId !== null,
  });

  const markRead = useMutation({
    mutationFn: (id: string) => apiPost(`/current-affairs/${id}/read`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["current-affairs"] }),
    onError: (err) => {
      if (err instanceof ApiError && err.status === 401) {
        toast("Sign in to track your reading progress");
      }
      // other errors stay silent — reading still works
    },  });

  const expand = (id: string) => {
    if (openId === id) {
      setOpenId(null);
      return;
    }
    setOpenId(id);
    markRead.mutate(id);
  };

  return (
    <div className="space-y-6" data-testid="current-affairs-page">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">Current Affairs Carta</p>
        <h1 className="mt-2 font-heading text-4xl tracking-tight text-slate-900">Read. Understand. Practice.</h1>
        <p className="mt-1 text-sm text-slate-500">The day's news, filtered by UPSC yield — each with a linked MCQ.</p>
      </div>

      <div className="flex flex-wrap gap-2" data-testid="ca-priority-filters">
        {PRIORITIES.map((p) => (
          <button
            key={p.value}
            data-testid={p.testid}
            onClick={() => setPriority(p.value)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              priority === p.value
                ? "border-sky-600 bg-sky-600 text-white"
                : "border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:text-sky-700",
            )}
          >
            {p.label}
          </button>
        ))}
      </div>

      {list.isLoading && <PageLoader label="Fetching the day's news" />}

      {list.isError && (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center" data-testid="ca-error">
          <Newspaper className="mx-auto size-8 text-slate-300" />
          <p className="mt-3 font-heading text-xl">Current affairs could not load.</p>
          <p className="mt-1 text-sm text-slate-500">The paper still exists — refresh once the connection returns.</p>
        </div>
      )}

      {list.data && list.data.length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No articles under this filter yet.
        </p>
      )}

      <div className="space-y-4">
        {list.data?.map((ca) => (
          <article
            key={ca.id}
            data-testid={`ca-card-${ca.id}`}
            className={cn(
              "overflow-hidden rounded-2xl border bg-white shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06)] transition-all duration-200",
              ca.read ? "border-slate-200/70 opacity-90" : "border-sky-200",
            )}
          >
            <button
              data-testid={`ca-expand-${ca.id}`}
              onClick={() => expand(ca.id)}
              className="w-full p-6 text-left sm:p-7"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="flex items-center gap-1 text-slate-400">
                  <CalendarDays className="size-3.5" /> {ca.date}
                </span>
                <span className="rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 font-semibold text-sky-800">
                  {ca.category}
                </span>
                <span className={cn("rounded-full border px-2 py-0.5 font-semibold", PRIORITY_STYLE[ca.priority])}>
                  {ca.priority === "must_read" ? "High UPSC Yield" : ca.priority === "important" ? "Important" : ca.priority === "useful" ? "Concept Booster" : "Low Priority"}
                </span>
                {ca.read && <span className="text-emerald-700">✓ read</span>}
              </div>
              <h2 className="mt-3 font-heading text-2xl leading-snug text-slate-900">{ca.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{ca.summary}</p>
              <span className="mt-3 flex items-center gap-1 text-sm font-semibold text-sky-700">
                {openId === ca.id ? "Hide details" : "Show details"} <ChevronDown className={cn("size-4 transition-transform", openId === ca.id && "rotate-180")} />
              </span>
            </button>

            {openId === ca.id && (
              <div className="border-t border-slate-100 bg-[#F8FAFC] p-6 sm:p-7" data-testid={`ca-detail-${ca.id}`}>
                {detail.isLoading && <PageLoader label="Opening the article" />}
                {detail.data && (
                  <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-7">
                      {detail.data.affair.media.length > 0 && (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" data-testid={`ca-media-${ca.id}`}>
                          {detail.data.affair.media.map((m, i) => <MediaView key={i} item={m} testid={`ca-media-item-${i}`} />)}
                        </div>
                      )}
                      {detail.data.affair.body.split("\n\n").map((para, i) => (
                        <p key={i} className="text-[15px] leading-relaxed text-slate-700">{para}</p>
                      ))}
                      <div className="rounded-xl border border-slate-200 bg-white p-4">
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700">Mains-ready key points</p>
                        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
                          {detail.data.affair.key_points.map((k, i) => <li key={i}>{k}</li>)}
                        </ul>
                      </div>
                      <p className="text-xs text-slate-400">Source: {detail.data.affair.source}</p>
                    </div>
                    <div className="space-y-4 lg:col-span-5">
                      {detail.data.questions.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-400">
                          No linked MCQ for this article.
                        </p>
                      ) : (
                        detail.data.questions.map((q) => (
                          <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-5" data-testid={`ca-mcq-${q.id}`}>
                            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-sky-700">
                              <BookOpen className="size-4" /> Linked MCQ · {q.subject}
                            </p>
                            <p className="mt-3 whitespace-pre-line text-[15px] font-medium leading-relaxed text-slate-900">
                              {q.question_text}
                            </p>
                            <Mcq
                              question={q}
                              testIdPrefix={`ca-mcq-${q.id}`}
                              checkFn={async (selected) => apiPost<AttemptResult>(`/questions/${q.id}/attempt`, { selected })}
                            />
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
