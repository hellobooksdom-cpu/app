// Hand-written mirrors of the Pydantic models in backend/models/ — nothing infers across the
// HTTP boundary, so this file must change in the same edit as any model change.

export interface UserOut {
  id: string;
  name: string;
  email: string;
  streak_count: number;
  streak_last: string | null;
  xp: number;
  role: "student" | "admin";
  created_at: string;
}

export interface Option {
  key: string;
  text: string;
}

export type CAPriority = "must_read" | "important" | "useful" | "low";

export interface CurrentAffair {
  id: string;
  date: string;
  title: string;
  summary: string;
  body: string;
  category: string;
  priority: CAPriority;
  section: string;
  is_live: boolean;
  updates: LiveUpdate[];
  gs_tags: string[];
  key_points: string[];
  source: string;
  media: MediaItem[];
  created_at: string;
  read?: boolean;
}

export interface QuestionPublic {
  id: string;
  kind: string;
  year: number | null;
  exam: string | null;
  subject: string;
  topic: string | null;
  question_text: string;
  options: Option[];
  difficulty: string;
  ca_id: string | null;
  image_url: string | null;
}

export interface Question extends QuestionPublic {
  answer_key: string;
  explanation: string;
  source: string | null;
  trap_note: string | null;
  created_by: string | null;
}

export interface CurrentAffairDetail {
  affair: CurrentAffair;
  questions: QuestionPublic[];
}

export interface AttemptResult {
  correct: boolean;
  answer_key: string;
  explanation: string;
  source: string | null;
  trap_note: string | null;
  community: Record<string, number>;
  xp_gained: number;
  streak_count: number;
}

export interface TestSeriesOut {
  id: string;
  title: string;
  description: string;
  subject: string;
  kind: string;
  duration_mins: number;
  marks_per_q: number;
  negative: number;
  question_count: number;
  course_id: string;
  locked: boolean;
}

export interface TestDetail {
  test: TestSeriesOut;
  questions: QuestionPublic[];
}

export interface ReviewItem {
  question: Question;
  selected: string | null;
  correct: boolean;
}

export interface TestResult {
  id: string;
  test_id: string;
  test_title: string;
  score: number;
  max_score: number;
  correct: number;
  wrong: number;
  unattempted: number;
  accuracy: number;
  rank: number;
  participants: number;
  percentile: number;
  review: ReviewItem[];
  submitted_at: string;
}

export interface TestAttemptOut {
  id: string;
  test_id: string;
  test_title: string;
  score: number;
  max_score: number;
  correct: number;
  wrong: number;
  unattempted: number;
  submitted_at: string;
}

export interface MainsQuestion {
  id: string;
  date: string;
  paper: string;
  subject: string;
  topic: string;
  question_text: string;
  directive: string;
  marks: number;
  word_limit: number;
  created_at: string;
}

export interface RubricItem {
  criterion: string;
  score: number;
  max: number;
  comment: string;
}

export interface UpgradeItem {
  impact: string;
  title: string;
  detail: string;
  example: string;
}

export interface MainsEvaluation {
  band: number;
  band_label: string;
  rubric: RubricItem[];
  key_findings: string[];
  upgrade_plan: UpgradeItem[];
  summary: string;
}

export interface MainsAnswerOut {
  id: string;
  question: MainsQuestion;
  answer_text: string;
  word_count: number;
  submitted_at: string;
  evaluation: MainsEvaluation;
}

export interface MentorMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

export interface DailyTarget {
  key: string;
  label: string;
  done: number;
  target: number;
}

export interface SubjectStat {
  subject: string;
  attempted: number;
  correct: number;
  accuracy: number;
}

export interface WeeklyStat {
  date: string;
  attempts: number;
  correct: number;
}

export interface DashboardOut {
  user: UserOut;
  exam_date: string;
  days_to_exam: number;
  targets: DailyTarget[];
  weekly: WeeklyStat[];
  subjects: SubjectStat[];
}

export interface MediaItem {
  kind: string; // image | video | audio | pdf
  url: string;
  caption: string;
}

export interface Material {
  id: string;
  title: string;
  description: string;
  subject: string;
  kind: string; // video | audio | pdf | image | article
  url: string;
  thumbnail_url: string;
  body: string;
  course_id: string;
  locked: boolean;
  created_at: string;
}

export interface Banner { title: string; subtitle: string; image_url: string; link: string }
export interface Stat { value: string; label: string }
export interface Testimonial { name: string; air: string; quote: string }

export interface LiveUpdate { time: string; text: string; media_url: string }
export interface BlockItem { title: string; body: string; image_url: string; link: string; tag: string }
export interface Block {
  id: string; type: string; title: string; subtitle: string; body: string; media_url: string;
  button_label: string; button_link: string; bg_color: string; text_color: string; items: BlockItem[]; limit: number; visible: boolean; animation: string;
}
export interface NavItem { label: string; to: string; group: string; highlight: boolean; badge: string }
export interface ProductLink { name: string; url: string }

export interface SiteSettings {
  brand_name: string;
  brand_tag: string;
  logo_url: string;
  primary_color: string;
  accent_color: string;
  heading_font: string;
  footer_text: string;
  explore_label: string;
  explore_link: string;
  products: ProductLink[];
  blocks: Block[];
  hero_title: string;
  hero_subtitle: string;
  hero_image_url: string;
  hero_video_url: string;
  hero_style: string;
  exam_chips: BlockItem[];
  contact_phone: string;
  contact_whatsapp: string;
  contact_email: string;
  app_links: ProductLink[];
  nav_items: NavItem[];
  mentor_name: string;
  header_cta_label: string;
  header_cta_link: string;
  header_ticker: string;
  hero_badge: string;
  cta_label: string;
  announcement: string;
  banners: Banner[];
  stats: Stat[];
  testimonials: Testimonial[];
}

export interface MediaFile {
  id: string;
  url: string;
  original_filename: string;
  content_type: string;
  size: number;
  created_at: string;
}

export interface PdfDraftQuestion {
  question_text: string;
  options: Option[];
  answer_key: string;
  explanation: string;
  subject: string;
  topic: string | null;
  difficulty: string;
  year: number | null;
}

export interface PdfDraft {
  filename: string;
  pages: number;
  questions: PdfDraftQuestion[];
}

export interface Bucket { label: string; attempted: number; correct: number; accuracy: number }
export interface TrendPoint { label: string; value: number; max: number | null }

export interface StudentAnalytics {
  total_attempts: number;
  total_correct: number;
  accuracy: number;
  xp: number;
  streak: number;
  percentile: number;
  ca_read: number;
  tests_taken: number;
  mains_written: number;
  avg_band: number;
  by_subject: Bucket[];
  by_difficulty: Bucket[];
  by_year: Bucket[];
  weak_topics: Bucket[];
  daily: TrendPoint[];
  test_trend: TrendPoint[];
  mains_trend: TrendPoint[];
  rubric_avg: TrendPoint[];
}

export interface AdminOverview {
  users: number;
  new_users_7d: number;
  attempts: number;
  tests_taken: number;
  mains_answers: number;
  content: Record<string, number>;
  most_missed: Bucket[];
  signups: TrendPoint[];
}

export interface LeaderRow { rank: number; name: string; score: number; max_score: number; is_me: boolean }
export interface Leaderboard { test_id: string; participants: number; rows: LeaderRow[]; my_rank: number | null; my_percentile: number | null }
export interface SectionCount { section: string; count: number }
export interface RevisionStart { test_id: string; question_count: number; subjects: string[] }
export interface NewsQuizOut { date: string; test: TestSeriesOut; stories: string[] }
export interface Board { id: string; name: string; slug: string; tagline: string; color: string; categories: string[]; show_in_nav: boolean; created_at: string }
export interface KV { label: string; value: string }
export interface VacancyRow { post: string; total: string; eligibility: string }
export interface BoardPost {
  id: string; board_id: string; category: string; title: string; org: string; post_date: string; last_date: string;
  link: string; body: string; media: MediaItem[]; is_new: boolean; is_live: boolean; created_at: string;
  total_posts: string; important_dates: KV[]; fees: KV[]; age_limit: KV[]; vacancies: VacancyRow[];
  slug: string; categories: string[]; department: string; short_description: string; description_html: string;
  image_url: string; image_alt: string; logo_url: string; state: string; publish_at: string | null; featured: boolean; important: boolean;
  status_override: string; release_date: string; application_start: string; fee_last_date: string; correction_window: string;
  admit_card_date: string; exam_date: string; result_date: string; answer_key_date: string; post_names: string[]; qualification: string;
  min_age: string; max_age: string; age_relaxation: string; selection_process: string; exam_pattern: string; syllabus: string;
  how_to_apply: string; instructions: string; links: NotifLink[]; documents: NotifDoc[]; meta_title: string; meta_description: string;
  seo_keywords: string; canonical_url: string; source_id: string; source_key: string; source_data: Record<string, string>;
  sync_enabled: boolean; protected_fields: string[]; edited_fields: string[]; status: string; updated_at: string;
}
export interface NotifLink { id: string; type: string; title: string; url: string; color: string; active: boolean; visible: boolean; new_tab: boolean; order: number }
export interface NotifDoc { kind: string; title: string; url: string }
export interface NotifCategory { id: string; name: string; slug: string; description: string; icon_url: string; order: number; enabled: boolean; created_at: string }
export interface NotifSource {
  id: string; name: string; kind: string; url: string; board_id: string; default_category: string; enabled: boolean; auto_publish: boolean;
  last_run: string | null; last_status: string; last_error: string; created_at: string;
}
export interface NotifSettings {
  section_heading: string; section_description: string; home_count: number; page_size: number; show_search: boolean; show_featured: boolean;
  card_show_description: boolean; hidden_categories: string[]; require_approval: boolean; sync_interval_mins: number;
  default_meta_title: string; default_meta_description: string;
}
export interface NotifPage { items: BoardPost[]; total: number; page: number; pages: number }
export interface NotifDetail { post: BoardPost; board: Board | null; related: BoardPost[] }
export interface SyncLog { id: string; source_id: string; source_name: string; at: string; ok: boolean; attempts: number; created: number; updated: number; skipped: number; message: string }
export interface NotifOverview {
  total: number; published: number; drafts: number; pending: number; archived: number; scheduled: number; categories: number;
  upcoming_exams: BoardPost[]; recently_updated: BoardPost[]; last_sync: SyncLog | null; failed_syncs: number; sources: number;
}
export interface BoardPage { board: Board; posts: BoardPost[] }
export interface Course {
  id: string; title: string; subtitle: string; exam: string; kind: string; period: string; price: number; mrp: number;
  thumbnail_url: string; video_url: string; features: string[]; badge: string; published: boolean; includes_premium: boolean; created_at: string;
}

// models/billing.py
export interface BillingConfig { enabled: boolean; key_id: string }
export interface CheckoutOut {
  mode: "order" | "subscription"; key_id: string; order_id: string; subscription_id: string; amount: number; currency: string;
  name: string; description: string; prefill_name: string; prefill_email: string;
}
export interface EntitlementOut { course_id: string; course_title: string; kind: string; active: boolean; cancelled: boolean; expires_at: string | null }
export interface AiUsage { mains_used: number; mains_limit: number; mentor_used: number; mentor_limit: number }
export interface MyAccess { premium: boolean; course_ids: string[]; entitlements: EntitlementOut[]; usage: AiUsage }
export interface CourseLessonTest { id: string; title: string; duration_mins: number; question_count: number; locked: boolean }
export interface CourseContents { course_id: string; unlocked: boolean; materials: Material[]; tests: CourseLessonTest[] }
export interface AlertPrefs { exams: string[]; email_alerts: boolean; phone: string; phone_verified: boolean; available_exams: string[]; sms_enabled: boolean }
export interface AlertItem { post: BoardPost; board_slug: string; unread: boolean }
export interface AlertFeed { unread: number; items: AlertItem[] }
