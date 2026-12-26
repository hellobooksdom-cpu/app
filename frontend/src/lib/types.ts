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
  created_at: string;
}

export interface Banner { title: string; subtitle: string; image_url: string; link: string }
export interface Stat { value: string; label: string }
export interface Testimonial { name: string; air: string; quote: string }

export interface LiveUpdate { time: string; text: string; media_url: string }
export interface BlockItem { title: string; body: string; image_url: string; link: string }
export interface Block {
  id: string; type: string; title: string; subtitle: string; body: string; media_url: string;
  button_label: string; button_link: string; bg_color: string; text_color: string; items: BlockItem[]; visible: boolean;
}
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
export interface BoardPost {
  id: string; board_id: string; category: string; title: string; org: string; post_date: string; last_date: string;
  link: string; body: string; media: MediaItem[]; is_new: boolean; is_live: boolean; created_at: string;
}
export interface BoardPage { board: Board; posts: BoardPost[] }
export interface Course {
  id: string; title: string; subtitle: string; exam: string; kind: string; period: string; price: number; mrp: number;
  thumbnail_url: string; video_url: string; features: string[]; badge: string; published: boolean; created_at: string;
}
