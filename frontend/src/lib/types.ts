// Hand-written mirrors of the Pydantic models in backend/models/ — nothing infers across the
// HTTP boundary, so this file must change in the same edit as any model change.

export interface UserOut {
  id: string;
  name: string;
  email: string;
  streak_count: number;
  streak_last: string | null;
  xp: number;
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
  gs_tags: string[];
  key_points: string[];
  source: string;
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
