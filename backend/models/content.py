"""Content + practice models — mirror in frontend/src/lib/types.ts."""

import uuid
from datetime import datetime, timezone

from pydantic import BaseModel, Field


def _uuid() -> str:
    return str(uuid.uuid4())


def _now() -> datetime:
    return datetime.now(timezone.utc)


class Option(BaseModel):
    key: str
    text: str


class MediaItem(BaseModel):
    kind: str  # image | video | audio | pdf
    url: str
    caption: str = ""


# --- Current affairs ---

class LiveUpdate(BaseModel):
    time: datetime = Field(default_factory=_now)
    text: str
    media_url: str = ""


class CurrentAffair(BaseModel):
    id: str = Field(default_factory=_uuid)
    date: str  # YYYY-MM-DD
    title: str
    summary: str
    body: str
    category: str  # "GS-2", "Prelims Pointer", ...
    priority: str  # must_read | important | useful | low
    section: str = "National"
    is_live: bool = False  # pulsing LIVE tag on the news desk
    updates: list[LiveUpdate] = []  # live-blog timeline, newest first  # National | International | Economy | Polity & Governance | Environment | Science & Tech | Sports & Awards | Editorial
    gs_tags: list[str] = []
    key_points: list[str] = []
    source: str = ""
    media: list[MediaItem] = []
    created_at: datetime = Field(default_factory=_now)


class CurrentAffairOut(CurrentAffair):
    read: bool = False


class CurrentAffairDetail(BaseModel):
    affair: CurrentAffairOut
    questions: list["QuestionPublic"]


# --- Questions (PYQ / CA-linked / AI-generated) ---

class Question(BaseModel):
    id: str = Field(default_factory=_uuid)
    kind: str  # pyq | ca | ai
    year: int | None = None
    exam: str | None = None
    subject: str
    topic: str | None = None
    question_text: str
    options: list[Option]
    answer_key: str
    explanation: str
    source: str | None = None
    trap_note: str | None = None
    difficulty: str = "medium"
    ca_id: str | None = None
    image_url: str | None = None
    created_by: str | None = None
    created_at: datetime = Field(default_factory=_now)


class QuestionPublic(BaseModel):
    """Question as served while practising — no answer_key, no explanation."""
    id: str
    kind: str
    year: int | None = None
    exam: str | None = None
    subject: str
    topic: str | None = None
    question_text: str
    options: list[Option]
    difficulty: str = "medium"
    ca_id: str | None = None
    image_url: str | None = None


class AttemptCreate(BaseModel):
    selected: str


class AttemptResult(BaseModel):
    correct: bool
    answer_key: str
    explanation: str
    source: str | None = None
    trap_note: str | None = None
    community: dict[str, int]  # option key -> % of aspirants
    xp_gained: int
    streak_count: int


class ExaminerRequest(BaseModel):
    topic: str
    style: str = "statement"  # statement | assertion | elimination


# --- Test series ---

class TestSeries(BaseModel):
    id: str = Field(default_factory=_uuid)
    title: str
    description: str
    subject: str
    kind: str  # sectional | full | pyq
    duration_mins: int
    marks_per_q: float = 2.0
    negative: float = 0.66
    question_ids: list[str] = []
    owner_id: str | None = None  # set for a student's personal revision test (hidden from catalog)
    course_id: str = ""  # set → only buyers of that course can open it
    created_at: datetime = Field(default_factory=_now)


class TestSeriesOut(BaseModel):
    id: str
    title: str
    description: str
    subject: str
    kind: str
    duration_mins: int
    marks_per_q: float
    negative: float
    question_count: int
    course_id: str = ""
    locked: bool = False


class TestDetail(BaseModel):
    test: TestSeriesOut
    questions: list[QuestionPublic]


class TestSubmit(BaseModel):
    answers: dict[str, str]  # question_id -> selected key (unanswered omitted)


class ReviewItem(BaseModel):
    question: Question
    selected: str | None
    correct: bool


class TestResult(BaseModel):
    id: str = Field(default_factory=_uuid)
    test_id: str
    test_title: str
    score: float
    max_score: float
    correct: int
    wrong: int
    unattempted: int
    accuracy: float
    rank: int = 1
    participants: int = 1
    percentile: int = 100
    review: list[ReviewItem]
    submitted_at: datetime = Field(default_factory=_now)


class TestAttemptOut(BaseModel):
    id: str
    test_id: str
    test_title: str
    score: float
    max_score: float
    correct: int
    wrong: int
    unattempted: int
    submitted_at: datetime


# --- Mains ---

class MainsQuestion(BaseModel):
    id: str = Field(default_factory=_uuid)
    date: str  # YYYY-MM-DD
    paper: str  # GS-1 | GS-2 | GS-3 | GS-4 | Essay
    subject: str
    topic: str
    question_text: str
    directive: str  # Examine | Discuss | ...
    marks: int = 10
    word_limit: int = 250
    created_at: datetime = Field(default_factory=_now)


class MainsSubmit(BaseModel):
    answer_text: str
    lang: str = "en"


class RubricItem(BaseModel):
    criterion: str
    score: int
    max: int
    comment: str


class UpgradeItem(BaseModel):
    impact: str  # high | medium
    title: str
    detail: str
    example: str = ""


class MainsEvaluation(BaseModel):
    band: float
    band_label: str
    rubric: list[RubricItem]
    key_findings: list[str]
    upgrade_plan: list[UpgradeItem]
    summary: str


class MainsAnswerOut(BaseModel):
    id: str = Field(default_factory=_uuid)
    question: MainsQuestion
    answer_text: str
    word_count: int
    submitted_at: datetime = Field(default_factory=_now)
    evaluation: MainsEvaluation


# --- Mentor ---

class MentorChatRequest(BaseModel):
    message: str
    lang: str = "en"


class MentorMessage(BaseModel):
    id: str
    role: str  # user | assistant
    content: str
    created_at: datetime


# --- Dashboard ---

class DailyTarget(BaseModel):
    key: str  # ca | mcq | mains
    label: str
    done: int
    target: int


class SubjectStat(BaseModel):
    subject: str
    attempted: int
    correct: int
    accuracy: int  # percent


class WeeklyStat(BaseModel):
    date: str
    attempts: int
    correct: int


class DashboardOut(BaseModel):
    user: "UserOut"
    exam_date: str
    days_to_exam: int
    targets: list[DailyTarget]
    weekly: list[WeeklyStat]
    subjects: list[SubjectStat]


from models.auth import UserOut  # noqa: E402  (needed by DashboardOut forward ref)

DashboardOut.model_rebuild()


# --- Study material, site settings (admin-editable) ---

class Material(BaseModel):
    id: str = Field(default_factory=_uuid)
    title: str
    description: str = ""
    subject: str = "General"
    kind: str = "video"  # video | audio | pdf | image | article
    url: str = ""  # uploaded file (/api/files/...) or external link (YouTube etc.)
    thumbnail_url: str = ""
    body: str = ""
    course_id: str = ""  # set → lesson of a paid course (locked for non-buyers)
    locked: bool = False  # output only
    created_at: datetime = Field(default_factory=_now)


class Banner(BaseModel):
    title: str
    subtitle: str = ""
    image_url: str = ""
    link: str = ""


class Stat(BaseModel):
    value: str
    label: str


class Testimonial(BaseModel):
    name: str
    air: str = ""
    quote: str


class BlockItem(BaseModel):
    title: str = ""
    body: str = ""
    image_url: str = ""
    link: str = ""
    tag: str = ""  # small extra (subscriber count, emoji icon, price…)


class Block(BaseModel):
    id: str = Field(default_factory=_uuid)
    type: str = "text"  # text | image | video | audio | features | cta | courses
    title: str = ""
    subtitle: str = ""
    body: str = ""
    media_url: str = ""
    button_label: str = ""
    button_link: str = ""
    bg_color: str = "#FFFFFF"
    text_color: str = "#0F172A"
    items: list[BlockItem] = []
    limit: int = 6  # for "notifications" blocks
    visible: bool = True
    animation: str = "fade-up"  # fade-up | slide-left | zoom | none


class ProductLink(BaseModel):
    name: str
    url: str


class NavItem(BaseModel):
    label: str
    to: str
    group: str = "main"  # main | more | hidden
    highlight: bool = False  # glowing pill (e.g. LIVE / NEW)
    badge: str = ""  # tiny tag like "NEW" or "LIVE"


class SiteSettings(BaseModel):
    brand_name: str = "KalamRobot"
    brand_tag: str = "UPSC CSE · AI"
    logo_url: str = ""
    primary_color: str = "#0284C7"
    accent_color: str = "#059669"
    heading_font: str = "Lora Variable"
    footer_text: str = "An independent study aid for all government exams."
    explore_label: str = "Explore more features"
    explore_link: str = "/courses"
    products: list[ProductLink] = []
    blocks: list[Block] = []
    hero_title: str = "Your Journey to LBSNAA Starts Today"
    hero_subtitle: str = "Your personal AI mentor for UPSC — daily current affairs, 15+ years of PYQ patterns, AI-evaluated mains answers and a mentor that never sleeps."
    hero_image_url: str = ""
    hero_video_url: str = ""
    hero_style: str = "spotlight"  # spotlight (dark, video/presenter) | classic (sky arc + LBSNAA)
    exam_chips: list[BlockItem] = []  # "Choose your exam" chips in the hero
    contact_phone: str = ""
    contact_whatsapp: str = ""
    contact_email: str = ""
    app_links: list[ProductLink] = []  # uploaded / external mp4 → animated hero background
    nav_items: list[NavItem] = []  # empty → app's default menu
    mentor_name: str = "Kalam Sir"  # AI mentor's display name (chat box, headings)
    header_cta_label: str = "Explore Courses"
    header_cta_link: str = "/courses"
    header_ticker: str = ""  # scrolling strip above the header (blank = hidden)
    hero_badge: str = "6 Lakh+ MCQs practised last month"
    cta_label: str = "Get Started Free"
    announcement: str = ""
    banners: list[Banner] = []
    stats: list[Stat] = []
    testimonials: list[Testimonial] = []


class MediaFile(BaseModel):
    id: str
    url: str
    original_filename: str
    content_type: str
    size: int
    created_at: datetime


# --- PDF → test ---

class PdfDraftQuestion(BaseModel):
    question_text: str
    options: list[Option]
    answer_key: str
    explanation: str = ""
    subject: str = "General"
    topic: str | None = None
    difficulty: str = "medium"
    year: int | None = None


class PdfDraft(BaseModel):
    filename: str
    pages: int
    questions: list[PdfDraftQuestion]


class PdfSaveRequest(BaseModel):
    title: str
    description: str = ""
    subject: str = "Mixed"
    kind: str = "sectional"
    duration_mins: int = 30
    marks_per_q: float = 2.0
    negative: float = 0.66
    questions: list[PdfDraftQuestion]


# --- Analytics ---

class Bucket(BaseModel):
    label: str
    attempted: int
    correct: int
    accuracy: int


class TrendPoint(BaseModel):
    label: str
    value: float
    max: float | None = None


class StudentAnalytics(BaseModel):
    total_attempts: int
    total_correct: int
    accuracy: int
    xp: int
    streak: int
    percentile: int
    ca_read: int
    tests_taken: int
    mains_written: int
    avg_band: float
    by_subject: list[Bucket]
    by_difficulty: list[Bucket]
    by_year: list[Bucket]
    weak_topics: list[Bucket]
    daily: list[TrendPoint]
    test_trend: list[TrendPoint]
    mains_trend: list[TrendPoint]
    rubric_avg: list[TrendPoint]


class AdminOverview(BaseModel):
    users: int
    new_users_7d: int
    attempts: int
    tests_taken: int
    mains_answers: int
    content: dict[str, int]
    most_missed: list[Bucket]
    signups: list[TrendPoint]


class LeaderRow(BaseModel):
    rank: int
    name: str
    score: float
    max_score: float
    is_me: bool = False


class Leaderboard(BaseModel):
    test_id: str
    participants: int
    rows: list[LeaderRow]
    my_rank: int | None = None
    my_percentile: int | None = None


class SectionCount(BaseModel):
    section: str
    count: int


class NewsQuizOut(BaseModel):
    date: str
    test: "TestSeriesOut"
    stories: list[str]


# --- Duplicable desks (e.g. Sarkari exam notifications) ---

class Board(BaseModel):
    id: str = Field(default_factory=_uuid)
    name: str
    slug: str
    tagline: str = ""
    color: str = "#B91C1C"
    categories: list[str] = []
    show_in_nav: bool = True
    created_at: datetime = Field(default_factory=_now)


class KV(BaseModel):
    label: str
    value: str = ""


class VacancyRow(BaseModel):
    post: str
    total: str = ""
    eligibility: str = ""


class NotifLink(BaseModel):
    id: str = Field(default_factory=_uuid)
    type: str = "Other Important Links"
    title: str
    url: str
    color: str = "#0284C7"
    active: bool = True
    visible: bool = True
    new_tab: bool = True
    order: int = 0


class NotifDoc(BaseModel):
    kind: str = "Official Notification"  # Official Notification | Admit Card | Syllabus | Other
    title: str = ""
    url: str


class BoardPost(BaseModel):
    id: str = Field(default_factory=_uuid)
    board_id: str
    category: str  # primary category (box)
    title: str
    org: str = ""
    post_date: str = ""
    last_date: str = ""
    link: str = ""
    body: str = ""
    media: list[MediaItem] = []
    is_new: bool = True
    is_live: bool = False
    total_posts: str = ""
    important_dates: list[KV] = []
    fees: list[KV] = []
    age_limit: list[KV] = []
    vacancies: list[VacancyRow] = []
    # --- full notification system ---
    slug: str = ""
    categories: list[str] = []  # extra categories (multi-assign)
    department: str = ""
    short_description: str = ""
    description_html: str = ""  # sanitized rich text
    image_url: str = ""
    image_alt: str = ""
    logo_url: str = ""
    state: str = "published"  # draft | pending | published | rejected | archived | trash
    publish_at: datetime | None = None  # scheduled publication
    featured: bool = False
    important: bool = False
    status_override: str = ""
    release_date: str = ""  # dates are YYYY-MM-DD (free text allowed; only ISO dates drive status)
    application_start: str = ""
    fee_last_date: str = ""
    correction_window: str = ""
    admit_card_date: str = ""
    exam_date: str = ""
    result_date: str = ""
    answer_key_date: str = ""
    post_names: list[str] = []
    qualification: str = ""
    min_age: str = ""
    max_age: str = ""
    age_relaxation: str = ""
    selection_process: str = ""
    exam_pattern: str = ""
    syllabus: str = ""
    how_to_apply: str = ""
    instructions: str = ""
    links: list[NotifLink] = []
    documents: list[NotifDoc] = []
    meta_title: str = ""
    meta_description: str = ""
    seo_keywords: str = ""
    canonical_url: str = ""
    source_id: str = ""
    source_key: str = ""  # dedupe key for imported items
    source_data: dict = {}  # original imported values (never shown publicly)
    sync_enabled: bool = True
    protected_fields: list[str] = []  # never overwritten by sync
    edited_fields: list[str] = []  # admin-edited → protected unless explicitly released
    status: str = ""  # computed, output only
    updated_at: datetime = Field(default_factory=_now)
    created_at: datetime = Field(default_factory=_now)


class BoardPage(BaseModel):
    board: Board
    posts: list[BoardPost]


# --- Courses & subscriptions ---

class Course(BaseModel):
    id: str = Field(default_factory=_uuid)
    title: str
    subtitle: str = ""
    exam: str = "UPSC"
    kind: str = "course"  # course | subscription
    period: str = ""  # e.g. "/month" for subscriptions
    price: float = 0
    mrp: float = 0
    thumbnail_url: str = ""
    video_url: str = ""
    features: list[str] = []
    badge: str = ""
    published: bool = True
    includes_premium: bool = False  # unlocks unlimited AI Mentor + Mains evaluation
    created_at: datetime = Field(default_factory=_now)


class NotifCategory(BaseModel):
    id: str = Field(default_factory=_uuid)
    name: str
    slug: str = ""
    description: str = ""
    icon_url: str = ""
    order: int = 0
    enabled: bool = True
    created_at: datetime = Field(default_factory=_now)


class NotifSource(BaseModel):
    id: str = Field(default_factory=_uuid)
    name: str
    kind: str = "rss"  # rss | atom (authorized feeds only)
    url: str
    board_id: str = ""
    default_category: str = "Important Updates"
    enabled: bool = True
    auto_publish: bool = False  # False → imported items wait in Pending Approvals
    last_run: datetime | None = None
    last_status: str = ""
    last_error: str = ""
    created_at: datetime = Field(default_factory=_now)


class NotifSettings(BaseModel):
    section_heading: str = "Latest Exam Notifications"
    section_description: str = "Jobs, admit cards, results and answer keys — updated daily."
    home_count: int = 8
    page_size: int = 12
    show_search: bool = True
    show_featured: bool = True
    card_show_description: bool = True
    hidden_categories: list[str] = []
    require_approval: bool = True
    sync_interval_mins: int = 30
    default_meta_title: str = ""
    default_meta_description: str = ""


class NotifPage(BaseModel):
    items: list[BoardPost]
    total: int
    page: int
    pages: int


class NotifDetail(BaseModel):
    post: BoardPost
    board: Board | None = None
    related: list[BoardPost] = []


class NotifOverview(BaseModel):
    total: int
    published: int
    drafts: int
    pending: int
    archived: int
    scheduled: int
    categories: int
    upcoming_exams: list[BoardPost]
    recently_updated: list[BoardPost]
    last_sync: dict | None = None
    failed_syncs: int
    sources: int


class SyncLog(BaseModel):
    id: str
    source_id: str
    source_name: str
    at: datetime
    ok: bool
    attempts: int
    created: int = 0
    updated: int = 0
    skipped: int = 0
    message: str = ""
