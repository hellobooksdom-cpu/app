# KalamRobot — UPSC AI Prep (SPEC)

Combines superkalam.com (UI: light sky palette, Lora serif headings, daily targets/streaks, AI mentor, mains evaluation) with examrobot.com functions (PYQ practice with explanations + trap notes + community stats, priority current affairs, reinforcement test series with palette, AI examiner/question generator).

## Stack
FastAPI (`/api` via api_router, routers in backend/routers) + MongoDB; React 19 + Vite + Tailwind v4 + shadcn. AI = Emergent Universal Key, model anthropic/claude-sonnet-5-5 (backend/lib/ai.py).

## Auth
Email + password, pbkdf2 hash, httpOnly cookie `kr_session` (30 days). Routes: POST /api/auth/signup|login|logout, GET /api/auth/me. Single role (aspirant). Demo user seeded (see test_credentials.md).
Public (no login): landing, current-affairs list/detail, PYQ question fetch, tests catalog/paper, mains question list. Login needed: attempts, CA mark-read, test submit, mains evaluate, examiner generate, mentor, dashboard.

## Routes (frontend)
/ landing · /login · /dashboard (auth-gated) · /current-affairs · /pyq-practice · /test-series · /test-series/:testId · /mains-evaluator · /ai-examiner · /ai-mentor

## API
- GET /api/current-affairs?priority= · GET /api/current-affairs/{id} (article + linked MCQs) · POST /api/current-affairs/{id}/read
- GET /api/questions?kind=&subject=&year= · GET /api/questions/next?subject=&year=&difficulty= (unseen first) · POST /api/questions/{id}/attempt {selected} → verdict, explanation, trap_note, community %, xp
- POST /api/examiner/generate {topic, style: statement|assertion|elimination} (AI) · GET /api/examiner/my-questions
- GET /api/tests · GET /api/tests/{id} · POST /api/tests/{id}/submit {answers:{qid:key}} (+2 / −0.66) · GET /api/tests/my-attempts
- GET /api/mains/questions · GET /api/mains/today · POST /api/mains/questions/{id}/submit {answer_text ≥30 words} (AI 7-point rubric) · GET /api/mains/my-answers
- GET /api/mentor/history · POST /api/mentor/chat {message} (SSE stream: data:{delta}|{done}|{error})
- GET /api/dashboard → user, days_to_exam (Prelims 2026-05-24), targets (ca/mcq/mains), weekly (7 days), subjects accuracy

## Data (collections)
users, sessions, current_affairs, questions (kind pyq|ca|ai), attempts, tests, test_attempts, mains_questions, mains_answers, ca_reads, mentor_messages.

## Seed (backend/seed.py, idempotent, insert-if-empty)
- 46 questions: 40 PYQs (ids q-pol-001..010, q-his-001..006, q-geo-001..006, q-eco-001..006, q-env-001..006, q-sci-001..006) + 6 CA-linked (q-ca-001..006).
  e.g. q-pol-001 Finance Commission → answer A; q-geo-001 (2025) → answer D.
- 6 current affairs ca-001..ca-006 dated today..today-5 (ca-001 BRICS, must_read, today).
- 3 tests: t-pol-001 (10 Qs, 12 min), t-env-001 (6 Qs, 8 min), t-gs-001 (20 Qs, 25 min).
- 3 mains questions mq-001 (today, GS-2 Finance Commission), mq-002, mq-003.
- Demo user with ~25 attempts over last 5 days, 1 CA read, 1 evaluated mains answer; streak 6 (last=yesterday) xp 168.

## Streak / XP
Any authenticated study action (login, attempt, CA read, test submit, mains submit) advances streak once per day. XP: correct +5, wrong +1, CA read +2, test +4/correct, mains +15.

## v2 — Admin panel, media, PDF→Test, analytics, dynamic landing
- **Admin role**: derived at request time from `ADMIN_EMAILS` in backend/.env (currently `hellobooksdom@gmail.com`). That person signs up normally with that email → `role: "admin"` in /api/auth/me. No admin password is seeded. `require_admin` guards every /api/admin/* route (students → 403).
- **/admin** page tabs: Overview (platform stats, signups 14d, most-missed questions) · Landing & Banners (hero title/subtitle/badge/CTA/announcement/hero image, banner carousel, stats, testimonials → /api/admin/site) · PDF → Test · Current Affairs · Questions · Tests · Mains · Study Material · Media Library.
- Generic CRUD: GET/POST /api/admin/content/{name}, PUT/DELETE /api/admin/content/{name}/{id} for name ∈ current_affairs, questions, tests, mains_questions, materials (validated by the Pydantic model). Delete is a hard delete by id (explicit admin action); media is soft-deleted.
- **Media**: POST /api/admin/media/upload (multipart, ≤50 MB; jpg/png/gif/webp/svg/pdf/mp4/webm/mov/mp3/wav/m4a/ogg) → Emergent Object Storage, path `kalamrobot/uploads/{admin_id}/{uuid}.{ext}`; served publicly at GET /api/files/{path} only if a non-deleted `media` record exists. YouTube links are accepted anywhere a URL is (embedded automatically).
- Media placement: current_affairs.media[] (gallery in CA detail), questions.image_url (shown in PYQ/CA/test MCQs), site hero image + banners, materials (url + thumbnail_url).
- **PDF → Test**: POST /api/admin/pdf-import (text PDF ≤20 MB, pypdf text → Claude JSON extraction, first ~24k chars) returns draft; admin edits/deletes/changes answer keys, then POST /api/admin/pdf-import/save creates questions (kind pyq) + a test. Scanned-image PDFs are rejected (422).
- **Public**: GET /api/site (defaults if never saved; hero = generated LBSNAA watercolor), GET /api/materials?kind=&subject=.
- **Student analytics**: GET /api/analytics/me → accuracy, attempts, XP percentile, streak, CA reads, tests, mains count/avg band, by subject/difficulty/year, weak topics, 30-day daily volume, test score trend, mains band trend, rubric averages (radar). Page /analytics (login required).
- Pages: /study-material (filter by kind, viewer dialog), /analytics, /admin. Nav shows Admin only for admin role.
- Landing (/) is fully driven by /api/site with SuperKalam-style motion: animated green arc, word-by-word serif title reveal, drifting clouds, parallax LBSNAA illustration, scroll reveals, auto-rotating banner carousel.

## v3 — News desk, Hindi Medium, leaderboard, revision, scanned PDFs
- **Current Affairs = "Kalam News Desk"** (/current-affairs): breaking ticker (must_read headlines, CSS keyframes `ticker`), masthead + search, sticky navy section bar (Home + 8 sections with counts: National, International, Economy, Polity & Governance, Environment, Science & Tech, Sports & Awards, Editorial) + dropdowns (GS Papers, Priority, Date: today/3d/week/month/all). Home view: lead story + Top Stories + per-section blocks; filtered view: chips + grid. Article page /current-affairs/:caId (marks read, media gallery, drop-cap body, key points, linked MCQ, "More from section").
  - API: GET /api/current-affairs?section=&gs=&priority=&days=&q=&lang= · GET /api/current-affairs/sections. `section` field on CurrentAffair (admin select). Seed has 14 articles (ca-001..ca-014).
- **Hindi Medium mode**: EN/हिं toggle in header (localStorage `kr_lang`, lib/lang.ts). `?lang=hi` on CA list/detail, /questions/next, /questions/{id}/attempt, /tests/{id}; nav labels + section names translated in UI; mentor gets `lang` in body and replies in Hindi. Translation = Gemini gemini-3-flash-preview, cached forever per string in db.translations (lib/i18n.py); failures fall back to English.
- **Leaderboard**: TestResult now has rank/participants/percentile (best attempt per student); GET /api/tests/{id}/leaderboard (auth) → top 20 + my rank. Shown on test result screen.
- **Weak-topic revision**: POST /api/revision/start → personal test (kind "revision", owner_id set, hidden from /api/tests catalog) from 3 weakest subjects: previously-wrong questions first, then unseen pyq/ca. Button on Dashboard (Subject Mastery) and Analytics; opens /test-series/{id}.
- **PDF → Test** now accepts text PDFs (pypdf → Claude), scanned PDFs (<200 chars text) and photos jpg/png/webp → Gemini OCR (FileContentWithMimeType).

## v4 — Live news desk, AI covers, Daily News Quiz, Hindi Mains
- **Live desk**: CA list + breaking ticker + article auto-refresh every 30s; masthead blinking LIVE dot + "updated Ns ago"; toast for stories that arrive while open. `is_live` bool on CurrentAffair (admin checkbox) → pulsing LIVE tag on cards/lead/article ("Live updates"). Video media: lead plays uploaded mp4 muted/looped; YouTube → thumbnail + play icon; cards show play overlay.
- **AI cover**: POST /api/admin/current-affairs/{id}/cover → Gemini Nano Banana (gemini-3.1-flash-image-preview) → Object Storage → media record → prepended to ca.media (caption "AI-generated illustration"; regenerating replaces it). Admin CA rows have "AI cover" / "New AI cover" button. ca-001, ca-007, ca-008 have covers.
- **Daily News Quiz**: GET /api/news-quiz/today → lazily builds once per date (db.daily_quizzes unique date, asyncio lock) 10 MCQs via Gemini flash from top ≤8 stories of last 3 days; questions stored kind "ca" with ca_id (so they also appear under the article); test kind "daily_quiz" (10 min) hidden from /api/tests catalog; per-test leaderboard reused. Banner on news desk home. Admin Overview: "Rebuild today's News Quiz" → POST /api/admin/news-quiz/regenerate.
- **Hindi Mains**: MainsSubmit.lang; with lang=hi the evaluator scores the Hindi answer and returns comments/findings/upgrade plan/summary in Hindi (criterion names stay English keys, UI maps them to Hindi labels). GET /api/mains/questions?lang=hi translates question/topic/directive. mains_answers store `lang`.
- Fix: POST /api/current-affairs/{id}/read is now an atomic upsert (double-fire no longer 500s).
