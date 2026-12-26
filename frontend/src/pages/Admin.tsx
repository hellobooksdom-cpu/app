import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Navigate } from "react-router-dom";
import { toast } from "sonner";
import { FileUp, Loader2, Plus, Sparkles, Trash2, X } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { ApiError, apiDelete, apiGet, apiPost, apiPut, apiUpload } from "@/lib/api";
import type { AdminOverview, MediaFile, PdfDraft, PdfDraftQuestion, SiteSettings } from "@/lib/types";
import { useMe } from "@/hooks/useMe";
import { PageLoader } from "@/components/AppShell";
import CrudSection from "@/components/CrudSection";
import type { Field } from "@/components/CrudSection";
import { MediaView, UploadButton, kindFromType } from "@/components/Media";
import { BOARD_FIELDS, COURSE_FIELDS, BlocksEditor, BrandThemeEditor, DuplicateBoardButton, LiveUpdatesButton, postFields } from "@/components/AdminExtras";
import type { Board } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const SUBJECTS = ["Polity", "History", "Geography", "Economy", "Environment", "Science & Technology", "CSAT", "General", "Mixed"];
const card = "rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06)]";

const CA_FIELDS: Field[] = [
  { key: "title", label: "Title", type: "text", required: true },
  { key: "date", label: "Date (YYYY-MM-DD)", type: "text", required: true },
  { key: "category", label: "Category (GS-1/2/3/4, Prelims Pointer)", type: "text", required: true },
  { key: "priority", label: "Priority", type: "select", choices: ["must_read", "important", "useful", "low"] },
  { key: "section", label: "News section", type: "select", choices: ["National", "International", "Economy", "Polity & Governance", "Environment", "Science & Tech", "Sports & Awards", "Editorial"] },
  { key: "is_live", label: "LIVE story (blinking red tag on the news desk)", type: "bool" },
  { key: "summary", label: "Summary", type: "textarea", required: true },
  { key: "body", label: "Full article (blank line = new paragraph)", type: "textarea", required: true },
  { key: "key_points", label: "Key points", type: "lines" },
  { key: "gs_tags", label: "GS tags", type: "lines" },
  { key: "source", label: "Source", type: "text" },
  { key: "media", label: "Images / video / audio", type: "media" },
];
const Q_FIELDS: Field[] = [
  { key: "kind", label: "Type", type: "select", choices: ["pyq", "ca", "ai"] },
  { key: "question_text", label: "Question", type: "textarea", required: true },
  { key: "options", label: "Options", type: "options" },
  { key: "answer_key", label: "Correct option", type: "select", choices: ["A", "B", "C", "D"] },
  { key: "explanation", label: "Explanation", type: "textarea", required: true },
  { key: "trap_note", label: "Trap note (examiner's lens)", type: "textarea" },
  { key: "subject", label: "Subject", type: "select", choices: SUBJECTS },
  { key: "topic", label: "Topic", type: "text" },
  { key: "difficulty", label: "Difficulty", type: "select", choices: ["easy", "medium", "hard"] },
  { key: "year", label: "Year", type: "number" },
  { key: "exam", label: "Exam label (e.g. UPSC Prelims 2024)", type: "text" },
  { key: "source", label: "Source / book reference", type: "text" },
  { key: "ca_id", label: "Linked current-affair id (optional)", type: "text" },
  { key: "image_url", label: "Question image / diagram", type: "file" },
];
const TEST_FIELDS: Field[] = [
  { key: "title", label: "Title", type: "text", required: true },
  { key: "description", label: "Description", type: "textarea" },
  { key: "subject", label: "Subject", type: "select", choices: SUBJECTS },
  { key: "kind", label: "Type", type: "select", choices: ["sectional", "full", "pyq"] },
  { key: "duration_mins", label: "Duration (minutes)", type: "number" },
  { key: "marks_per_q", label: "Marks per question", type: "number" },
  { key: "negative", label: "Negative per wrong", type: "number" },
  { key: "question_ids", label: "Question ids (one per line — copy from Questions tab)", type: "ids" },
];
const MAINS_FIELDS: Field[] = [
  { key: "date", label: "Date (YYYY-MM-DD)", type: "text", required: true },
  { key: "paper", label: "Paper", type: "select", choices: ["GS-1", "GS-2", "GS-3", "GS-4", "Essay"] },
  { key: "subject", label: "Subject", type: "text" },
  { key: "topic", label: "Topic", type: "text" },
  { key: "directive", label: "Directive (Examine, Discuss…)", type: "text" },
  { key: "question_text", label: "Question", type: "textarea", required: true },
  { key: "marks", label: "Marks", type: "number" },
  { key: "word_limit", label: "Word limit", type: "number" },
];
const MAT_FIELDS: Field[] = [
  { key: "title", label: "Title", type: "text", required: true },
  { key: "kind", label: "Type", type: "select", choices: ["video", "audio", "pdf", "image", "article"] },
  { key: "subject", label: "Subject", type: "select", choices: SUBJECTS },
  { key: "description", label: "Short description", type: "textarea" },
  { key: "url", label: "File (upload) or YouTube / external link", type: "file" },
  { key: "thumbnail_url", label: "Thumbnail image", type: "file" },
  { key: "body", label: "Notes / article text", type: "textarea" },
];

function CoverButton({ id, hasImage }: { id: string; hasImage: boolean }) {
  const qc = useQueryClient();
  const gen = useMutation({
    mutationFn: () => apiPost<{ url: string }>(`/admin/current-affairs/${id}/cover`),
    onSuccess: () => { toast.success("AI cover added to the story"); qc.invalidateQueries(); },
    onError: (err) => toast.error((err instanceof ApiError && (err.body as { detail?: string } | null)?.detail) || "Cover generation failed"),
  });
  return (
    <button data-testid={`admin-ai-cover-${id}`} disabled={gen.isPending} onClick={() => gen.mutate()}
      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-60 ${hasImage ? "text-slate-500 hover:bg-slate-100" : "bg-violet-50 text-violet-700 hover:bg-violet-100"}`}>
      {gen.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />} {gen.isPending ? "Painting…" : hasImage ? "New AI cover" : "AI cover"}
    </button>
  );
}

function QuizRegenerate() {
  const qc = useQueryClient();
  const regen = useMutation({
    mutationFn: () => apiPost<{ test_id: string }>("/admin/news-quiz/regenerate"),
    onSuccess: () => { toast.success("Today's News Quiz rebuilt from the latest stories"); qc.invalidateQueries(); },
    onError: () => toast.error("Could not rebuild the quiz"),
  });
  return (
    <Button data-testid="admin-regenerate-quiz" variant="outline" className="rounded-full" disabled={regen.isPending} onClick={() => regen.mutate()}>
      {regen.isPending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />} Rebuild today's News Quiz
    </Button>
  );
}

function Overview() {
  const { data } = useQuery({ queryKey: ["admin", "overview"], queryFn: () => apiGet<AdminOverview>("/admin/overview") });
  if (!data) return <PageLoader label="Crunching platform stats" />;
  const tiles = [
    ["Students", data.users], ["New this week", data.new_users_7d], ["MCQ attempts", data.attempts],
    ["Tests taken", data.tests_taken], ["Mains evaluated", data.mains_answers],
    ...Object.entries(data.content).map(([k, v]) => [k.replace("_", " "), v] as [string, number]),
  ] as [string, number][];
  return (
    <div className="space-y-6" data-testid="admin-overview">
      <div className="flex justify-end"><QuizRegenerate /></div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        {tiles.map(([label, v]) => (
          <div key={label} className={card} data-testid={`admin-stat-${label.replace(/\s+/g, "-").toLowerCase()}`}>
            <p className="font-mono text-3xl font-bold text-sky-700">{v}</p>
            <p className="mt-1 text-xs capitalize text-slate-500">{label}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className={card}>
          <h3 className="font-heading text-xl">Signups — last 14 days</h3>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.signups}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <Tooltip /><Bar dataKey="value" name="Signups" fill="#0284C7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className={card}>
          <h3 className="font-heading text-xl">Most-missed questions</h3>
          <div className="mt-4 space-y-3">
            {data.most_missed.map((b, i) => (
              <div key={i} className="text-sm">
                <p className="truncate text-slate-700">{b.label}</p>
                <p className="font-mono text-xs text-rose-600">{b.accuracy}% correct · {b.attempted} attempts</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SiteEditor() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["site"], queryFn: () => apiGet<SiteSettings>("/site") });
  const [s, setS] = useState<SiteSettings | null>(null);
  useEffect(() => { if (data && !s) setS(data); }, [data, s]);
  const save = useMutation({
    mutationFn: (body: SiteSettings) => apiPut<SiteSettings>("/admin/site", body),
    onSuccess: () => { toast.success("Landing page updated"); qc.invalidateQueries({ queryKey: ["site"] }); },
    onError: () => toast.error("Could not save site settings"),
  });
  if (!s) return <PageLoader />;
  const set = <K extends keyof SiteSettings>(k: K, v: SiteSettings[K]) => setS({ ...s, [k]: v });
  return (
    <div className="space-y-6" data-testid="admin-site-editor">
      <BrandThemeEditor s={s} set={set} />
      <BlocksEditor blocks={s.blocks} onChange={(b) => set("blocks", b)} />
      <div className={card + " space-y-4"}>
        <h3 className="font-heading text-xl">Hero section</h3>
        <Input data-testid="site-hero-title" value={s.hero_title} onChange={(e) => set("hero_title", e.target.value)} />
        <Textarea data-testid="site-hero-subtitle" value={s.hero_subtitle} onChange={(e) => set("hero_subtitle", e.target.value)} />
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <Input data-testid="site-hero-badge" placeholder="Badge" value={s.hero_badge} onChange={(e) => set("hero_badge", e.target.value)} />
          <Input data-testid="site-cta-label" placeholder="CTA label" value={s.cta_label} onChange={(e) => set("cta_label", e.target.value)} />
          <Input data-testid="site-announcement" placeholder="Announcement bar (optional)" value={s.announcement} onChange={(e) => set("announcement", e.target.value)} />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Input data-testid="site-hero-image" className="flex-1" value={s.hero_image_url} onChange={(e) => set("hero_image_url", e.target.value)} />
          <UploadButton testid="site-hero-image-upload" accept="image/*" label="Upload hero image" onUploaded={(f) => set("hero_image_url", f.url)} />
        </div>
        {s.hero_image_url && <img src={s.hero_image_url} alt="hero preview" className="h-40 rounded-xl object-cover" />}
      </div>

      <div className={card + " space-y-3"}>
        <div className="flex items-center justify-between"><h3 className="font-heading text-xl">Banners (carousel)</h3>
          <Button size="sm" variant="outline" data-testid="site-add-banner" onClick={() => set("banners", [...s.banners, { title: "New banner", subtitle: "", image_url: "", link: "" }])}><Plus className="size-4" /> Banner</Button></div>
        {s.banners.map((b, i) => (
          <div key={i} className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 p-3 md:grid-cols-12" data-testid={`site-banner-${i}`}>
            <Input className="md:col-span-3" placeholder="Title" value={b.title} onChange={(e) => set("banners", s.banners.map((x, j) => j === i ? { ...x, title: e.target.value } : x))} />
            <Input className="md:col-span-4" placeholder="Subtitle" value={b.subtitle} onChange={(e) => set("banners", s.banners.map((x, j) => j === i ? { ...x, subtitle: e.target.value } : x))} />
            <Input className="md:col-span-2" placeholder="Link (/test-series)" value={b.link} onChange={(e) => set("banners", s.banners.map((x, j) => j === i ? { ...x, link: e.target.value } : x))} />
            <div className="flex items-center gap-2 md:col-span-3">
              <UploadButton accept="image/*" label={b.image_url ? "Replace" : "Image"} onUploaded={(f) => set("banners", s.banners.map((x, j) => j === i ? { ...x, image_url: f.url } : x))} />
              <button onClick={() => set("banners", s.banners.filter((_, j) => j !== i))} className="text-rose-500"><Trash2 className="size-4" /></button>
            </div>
          </div>
        ))}
      </div>

      <div className={card + " space-y-3"}>
        <div className="flex items-center justify-between"><h3 className="font-heading text-xl">Stats strip & testimonials</h3>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => set("stats", [...s.stats, { value: "0", label: "label" }])}><Plus className="size-4" /> Stat</Button>
            <Button size="sm" variant="outline" onClick={() => set("testimonials", [...s.testimonials, { name: "Name", air: "", quote: "" }])}><Plus className="size-4" /> Testimonial</Button>
          </div></div>
        {s.stats.map((st, i) => (
          <div key={`st${i}`} className="flex gap-2">
            <Input className="w-32" value={st.value} onChange={(e) => set("stats", s.stats.map((x, j) => j === i ? { ...x, value: e.target.value } : x))} />
            <Input value={st.label} onChange={(e) => set("stats", s.stats.map((x, j) => j === i ? { ...x, label: e.target.value } : x))} />
            <button onClick={() => set("stats", s.stats.filter((_, j) => j !== i))} className="text-rose-500"><X className="size-4" /></button>
          </div>
        ))}
        {s.testimonials.map((t, i) => (
          <div key={`t${i}`} className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 p-3 md:grid-cols-12">
            <Input className="md:col-span-2" value={t.name} onChange={(e) => set("testimonials", s.testimonials.map((x, j) => j === i ? { ...x, name: e.target.value } : x))} />
            <Input className="md:col-span-3" placeholder="AIR / tagline" value={t.air} onChange={(e) => set("testimonials", s.testimonials.map((x, j) => j === i ? { ...x, air: e.target.value } : x))} />
            <Input className="md:col-span-6" placeholder="Quote" value={t.quote} onChange={(e) => set("testimonials", s.testimonials.map((x, j) => j === i ? { ...x, quote: e.target.value } : x))} />
            <button onClick={() => set("testimonials", s.testimonials.filter((_, j) => j !== i))} className="text-rose-500 md:col-span-1"><X className="size-4" /></button>
          </div>
        ))}
      </div>
      <Button data-testid="site-save-button" size="lg" className="w-full rounded-full bg-emerald-600 hover:bg-emerald-700" disabled={save.isPending} onClick={() => save.mutate(s)}>
        {save.isPending ? "Saving…" : "Publish landing page"}
      </Button>
    </div>
  );
}

function PdfImporter() {
  const qc = useQueryClient();
  const [draft, setDraft] = useState<PdfDraft | null>(null);
  const [busy, setBusy] = useState(false);
  const [meta, setMeta] = useState({ title: "", subject: "Mixed", duration_mins: 30, marks_per_q: 2, negative: 0.66 });

  const pick = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    setDraft(null);
    try {
      const d = await apiUpload<PdfDraft>("/admin/pdf-import", f);
      setDraft(d);
      setMeta((m) => ({ ...m, title: m.title || f.name.replace(/\.pdf$/i, ""), duration_mins: Math.max(10, Math.round(d.questions.length * 1.2)) }));
      toast.success(`${d.questions.length} questions extracted — review below`);
    } catch (err) {
      toast.error((err instanceof ApiError && (err.body as { detail?: string } | null)?.detail) || "PDF import failed");
    } finally { setBusy(false); }
  };

  const save = useMutation({
    mutationFn: () => apiPost("/admin/pdf-import/save", { ...meta, questions: draft!.questions }),
    onSuccess: () => { toast.success("Test published to Test Series"); setDraft(null); qc.invalidateQueries(); },
    onError: () => toast.error("Could not save the test"),
  });

  const upd = (i: number, patch: Partial<PdfDraftQuestion>) =>
    setDraft((d) => d && { ...d, questions: d.questions.map((q, j) => (j === i ? { ...q, ...patch } : q)) });

  return (
    <div className="space-y-6" data-testid="admin-pdf-importer">
      <div className={card + " text-center"}>
        <FileUp className="mx-auto size-10 text-sky-500" />
        <h3 className="mt-3 font-heading text-2xl">PDF → Test converter</h3>
        <p className="mx-auto mt-1 max-w-lg text-sm text-slate-500">Upload a question paper or notes — text PDF, scanned PDF, or a phone photo (jpg/png, ≤20 MB). AI reads it (OCR for scans) and extracts MCQs with answers & explanations — review, edit, then publish as a timed test.</p>
        <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-sky-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-sky-700">
          {busy ? <Loader2 className="size-4 animate-spin" /> : <FileUp className="size-4" />} {busy ? "Reading PDF with AI (up to a minute)…" : "Choose PDF or photo"}
          <input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" className="hidden" data-testid="pdf-import-input" disabled={busy} onChange={(e) => void pick(e.target.files?.[0])} />
        </label>
      </div>
      {draft && (
        <>
          <div className={card + " grid grid-cols-1 gap-3 md:grid-cols-5"}>
            <Input data-testid="pdf-test-title" className="md:col-span-2" placeholder="Test title" value={meta.title} onChange={(e) => setMeta({ ...meta, title: e.target.value })} />
            <select className="h-9 rounded-lg border border-slate-200 px-2 text-sm" value={meta.subject} onChange={(e) => setMeta({ ...meta, subject: e.target.value })}>{SUBJECTS.map((x) => <option key={x}>{x}</option>)}</select>
            <Input type="number" title="Minutes" value={meta.duration_mins} onChange={(e) => setMeta({ ...meta, duration_mins: Number(e.target.value) })} />
            <Input type="number" step="0.01" title="Negative" value={meta.negative} onChange={(e) => setMeta({ ...meta, negative: Number(e.target.value) })} />
          </div>
          <p className="text-sm text-slate-500" data-testid="pdf-draft-count">{draft.questions.length} questions from {draft.filename} ({draft.pages} pages)</p>
          {draft.questions.map((q, i) => (
            <div key={i} className={card + " space-y-2"} data-testid={`pdf-draft-q-${i}`}>
              <div className="flex items-center justify-between"><span className="font-mono text-xs font-bold text-slate-400">Q{i + 1} · {q.subject}</span>
                <button onClick={() => setDraft({ ...draft, questions: draft.questions.filter((_, j) => j !== i) })} className="text-rose-500"><Trash2 className="size-4" /></button></div>
              <Textarea value={q.question_text} onChange={(e) => upd(i, { question_text: e.target.value })} />
              {q.options.map((o, oi) => (
                <div key={o.key} className="flex items-center gap-2">
                  <button onClick={() => upd(i, { answer_key: o.key })} className={`size-7 shrink-0 rounded-full border text-xs font-bold ${q.answer_key === o.key ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300"}`}>{o.key}</button>
                  <Input value={o.text} onChange={(e) => upd(i, { options: q.options.map((x, j) => (j === oi ? { ...x, text: e.target.value } : x)) })} />
                </div>
              ))}
              <Textarea className="text-xs" value={q.explanation} onChange={(e) => upd(i, { explanation: e.target.value })} />
            </div>
          ))}
          <Button data-testid="pdf-publish-button" size="lg" className="w-full rounded-full bg-emerald-600 hover:bg-emerald-700" disabled={save.isPending || !meta.title} onClick={() => save.mutate()}>
            {save.isPending ? "Publishing…" : `Publish test (${draft.questions.length} questions)`}
          </Button>
        </>
      )}
    </div>
  );
}

function MediaLibrary() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin", "media"], queryFn: () => apiGet<MediaFile[]>("/admin/media") });
  const del = useMutation({ mutationFn: (id: string) => apiDelete(`/admin/media/${id}`), onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "media"] }) });
  return (
    <div className="space-y-4" data-testid="admin-media-library">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-2xl">Media library</h2>
        <UploadButton testid="media-library-upload" label="Upload file" onUploaded={() => qc.invalidateQueries({ queryKey: ["admin", "media"] })} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data?.map((m) => (
          <div key={m.id} className="space-y-2" data-testid={`media-item-${m.id}`}>
            <MediaView item={{ kind: kindFromType(m.content_type), url: m.url, caption: m.original_filename }} />
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="flex-1" onClick={() => { void navigator.clipboard.writeText(m.url); toast.success("URL copied"); }}>Copy URL</Button>
              <Button size="sm" variant="outline" className="text-rose-600" onClick={() => del.mutate(m.id)}><Trash2 className="size-4" /></Button>
            </div>
          </div>
        ))}
        {data?.length === 0 && <p className="text-sm text-slate-400">No uploads yet.</p>}
      </div>
    </div>
  );
}

function DeskPostsTab() {
  const { data: boards } = useQuery({ queryKey: ["boards"], queryFn: () => apiGet<Board[]>("/boards") });
  if (!boards) return <PageLoader />;
  const fields = postFields(boards.map((b) => b.id)).map((f) => (f.key === "board_id" ? { ...f, labels: Object.fromEntries(boards.map((b) => [b.id, b.name])) } : f));
  const names = Object.fromEntries(boards.map((b) => [b.id, b.name]));
  return <CrudSection collection="board_posts" title="Desk Posts (notifications)" fields={fields} display={(r) => ({ primary: String(r.title), secondary: `${names[String(r.board_id)] ?? "?"} · ${r.category} · ${r.last_date ? `last date ${r.last_date}` : ""}` })} />;
}

export default function Admin() {
  const { data: me, isLoading } = useMe();
  if (isLoading) return <PageLoader label="Checking admin access" />;
  if (!me) return <Navigate to="/login" replace />;
  if (me.role !== "admin") {
    return <div className={card + " text-center"} data-testid="admin-forbidden"><p className="font-heading text-xl">Admin access only.</p><p className="mt-1 text-sm text-slate-500">This account is not an admin.</p></div>;
  }
  return (
    <div className="space-y-6" data-testid="admin-page">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">Control Panel</p>
        <h1 className="mt-2 font-heading text-4xl tracking-tight">Admin</h1>
        <p className="text-sm text-slate-500">Everything here goes live on the site instantly.</p>
      </div>
      <Tabs defaultValue="overview">
        <TabsList className="flex h-auto flex-wrap justify-start gap-1" data-testid="admin-tabs">
          {[["overview", "Overview"], ["site", "Brand, Theme & Page Builder"], ["pdf", "PDF → Test"], ["ca", "Current Affairs"], ["questions", "Questions"], ["tests", "Tests"], ["mains", "Mains"], ["materials", "Study Material"], ["desks", "Desks"], ["desk_posts", "Desk Posts"], ["courses", "Courses"], ["media", "Media Library"]].map(([v, l]) => (
            <TabsTrigger key={v} value={v} data-testid={`admin-tab-${v}`}>{l}</TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="overview" className="mt-6"><Overview /></TabsContent>
        <TabsContent value="site" className="mt-6"><SiteEditor /></TabsContent>
        <TabsContent value="pdf" className="mt-6"><PdfImporter /></TabsContent>
        <TabsContent value="ca" className="mt-6"><CrudSection collection="current_affairs" title="Current Affairs" fields={CA_FIELDS} rowActions={(r) => <><LiveUpdatesButton id={r.id} /><CoverButton id={r.id} hasImage={(r.media as { kind: string }[]).some((m) => m.kind === "image")} /></>} display={(r) => ({ primary: String(r.title), secondary: `${r.date} · ${r.section ?? ""} · ${r.priority} · ${(r.media as unknown[]).length} media` })} /></TabsContent>
        <TabsContent value="questions" className="mt-6"><CrudSection collection="questions" title="Questions" fields={Q_FIELDS} display={(r) => ({ primary: String(r.question_text), secondary: `${r.id} · ${r.kind} · ${r.subject} · ${r.year ?? ""} · ans ${r.answer_key}` })} /></TabsContent>
        <TabsContent value="tests" className="mt-6"><CrudSection collection="tests" title="Tests" fields={TEST_FIELDS} display={(r) => ({ primary: String(r.title), secondary: `${(r.question_ids as string[]).length} Qs · ${r.duration_mins} min · ${r.kind}` })} /></TabsContent>
        <TabsContent value="mains" className="mt-6"><CrudSection collection="mains_questions" title="Mains Questions" fields={MAINS_FIELDS} display={(r) => ({ primary: String(r.question_text), secondary: `${r.date} · ${r.paper} · ${r.marks} marks` })} /></TabsContent>
        <TabsContent value="materials" className="mt-6"><CrudSection collection="materials" title="Study Material" fields={MAT_FIELDS} display={(r) => ({ primary: String(r.title), secondary: `${r.kind} · ${r.subject}` })}
          preview={(r) => (r.url ? <MediaView item={{ kind: String(r.kind) === "article" ? "pdf" : String(r.kind), url: String(r.url), caption: "" }} /> : <span className="text-xs text-slate-400">Preview appears after you add a file or link</span>)} /></TabsContent>
        <TabsContent value="desks" className="mt-6"><CrudSection collection="boards" title="Desks (duplicable sections)" fields={BOARD_FIELDS} rowActions={(r) => <DuplicateBoardButton id={r.id} />} display={(r) => ({ primary: String(r.name), secondary: `/desk/${r.slug} · ${(r.categories as string[]).length} boxes · ${r.show_in_nav ? "in menu" : "hidden"}` })} /></TabsContent>
        <TabsContent value="desk_posts" className="mt-6"><DeskPostsTab /></TabsContent>
        <TabsContent value="courses" className="mt-6"><CrudSection collection="courses" title="Courses & Subscriptions" fields={COURSE_FIELDS} display={(r) => ({ primary: String(r.title), secondary: `${r.kind} · ₹${r.price}${r.period ?? ""} · ${r.published ? "published" : "draft"}` })} /></TabsContent>
        <TabsContent value="media" className="mt-6"><MediaLibrary /></TabsContent>
      </Tabs>
    </div>
  );
}
