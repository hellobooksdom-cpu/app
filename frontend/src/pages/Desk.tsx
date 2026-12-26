import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CalendarDays, ExternalLink, Search } from "lucide-react";
import { apiGet } from "@/lib/api";
import type { BoardPage, BoardPost } from "@/lib/types";
import { PageLoader } from "@/components/AppShell";
import { MediaView } from "@/components/Media";
import { LiveDot } from "@/pages/CurrentAffairs";

// One generic, admin-duplicable desk (e.g. "Exam Notifications"): category boxes like sarkariresult.com.
export function Desk() {
  const { slug } = useParams<{ slug: string }>();
  const [q, setQ] = useState("");
  const { data, isLoading, isError } = useQuery({
    queryKey: ["desk", slug], queryFn: () => apiGet<BoardPage>(`/boards/${slug}`), refetchInterval: 30_000,
  });
  if (isLoading) return <PageLoader label="Opening the desk" />;
  if (isError || !data) return <p className="rounded-xl border bg-white p-8 text-center text-sm text-slate-500" data-testid="desk-error">Desk not found.</p>;
  const { board } = data;
  const posts = data.posts.filter((p) => !q || `${p.title} ${p.org}`.toLowerCase().includes(q.toLowerCase()));
  const cats = board.categories.length ? board.categories : Array.from(new Set(data.posts.map((p) => p.category)));
  const live = data.posts.filter((p) => p.is_live || p.is_new).slice(0, 8);

  return (
    <div className="space-y-6" data-testid="desk-page">
      <div className="overflow-hidden rounded-2xl text-center text-white shadow-lg" style={{ background: board.color }}>
        <div className="px-6 py-8">
          <h1 className="font-heading text-4xl font-bold sm:text-5xl" data-testid="desk-title">{board.name}</h1>
          {board.tagline && <p className="mt-2 text-white/85">{board.tagline}</p>}
        </div>
        {live.length > 0 && (
          <div className="flex items-center gap-3 overflow-hidden bg-black/25 py-2 text-sm">
            <LiveDot className="ml-4 shrink-0" />
            <div className="relative flex-1 overflow-hidden">
              <div className="flex w-max animate-[ticker_35s_linear_infinite] gap-10 whitespace-nowrap">
                {[...live, ...live].map((p, i) => <Link key={i} to={`/desk/${board.slug}/${p.id}`} className="hover:text-amber-200">▸ {p.title}</Link>)}
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="relative mx-auto max-w-md">
        <Search className="absolute left-3 top-2.5 size-4 text-slate-400" />
        <input data-testid="desk-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search notifications…"
          className="h-9 w-full rounded-full border border-slate-300 bg-white pl-9 pr-3 text-sm outline-none focus:border-sky-500" />
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {cats.map((cat) => {
          const items = posts.filter((p) => p.category === cat);
          return (
            <section key={cat} className="overflow-hidden rounded-xl border-2 bg-white" style={{ borderColor: board.color }} data-testid={`desk-box-${cat.toLowerCase().replace(/[^a-z]+/g, "-")}`}>
              <h2 className="py-2.5 text-center text-lg font-bold text-white" style={{ background: board.color }}>{cat}</h2>
              <ul className="divide-y divide-slate-100">
                {items.length === 0 && <li className="px-4 py-3 text-sm text-slate-400">Nothing here yet.</li>}
                {items.map((p) => (
                  <li key={p.id}>
                    <Link to={`/desk/${board.slug}/${p.id}`} data-testid={`desk-post-${p.id}`} className="flex items-start gap-2 px-4 py-2.5 text-sm font-medium text-blue-800 hover:bg-slate-50 hover:underline">
                      <span className="mt-0.5 text-slate-400">»</span>
                      <span className="flex-1">{p.title}{p.last_date && <span className="ml-1 text-xs text-rose-600">(Last date: {p.last_date})</span>}</span>
                      {p.is_live ? <LiveDot /> : p.is_new && <span className="animate-pulse rounded bg-rose-600 px-1.5 text-[10px] font-black text-white">NEW</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export function DeskPost() {
  const { slug, postId } = useParams<{ slug: string; postId: string }>();
  const { data: p, isLoading, isError } = useQuery({ queryKey: ["desk-post", postId], queryFn: () => apiGet<BoardPost>(`/board-posts/${postId}`) });
  if (isLoading) return <PageLoader />;
  if (isError || !p) return <p className="rounded-xl border bg-white p-8 text-center text-sm text-slate-500">Post not found.</p>;
  return (
    <article className="mx-auto max-w-3xl space-y-5" data-testid="desk-post-page">
      <Link to={`/desk/${slug}`} className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-slate-900"><ArrowLeft className="size-4" /> Back</Link>
      <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-rose-700">{p.is_live && <LiveDot />}{p.category} · {p.org}</p>
      <h1 className="font-heading text-4xl font-bold leading-tight text-slate-900" data-testid="desk-post-title">{p.title}</h1>
      <div className="flex flex-wrap gap-4 rounded-xl border border-slate-200 bg-white p-4 text-sm">
        {p.post_date && <span className="flex items-center gap-1"><CalendarDays className="size-4 text-slate-400" /> Posted: {p.post_date}</span>}
        {p.last_date && <span className="font-semibold text-rose-600">Last date: {p.last_date}</span>}
      </div>
      {p.media.map((m, i) => <MediaView key={i} item={m} />)}
      <div className="space-y-4 text-[16px] leading-7 text-slate-800">{p.body.split("\n\n").map((t, i) => <p key={i}>{t}</p>)}</div>
      {p.link && <a href={p.link} target="_blank" rel="noreferrer" data-testid="desk-post-link" className="inline-flex items-center gap-2 rounded-full bg-sky-600 px-6 py-2.5 font-semibold text-white hover:bg-sky-700">Official link <ExternalLink className="size-4" /></a>}
    </article>
  );
}
