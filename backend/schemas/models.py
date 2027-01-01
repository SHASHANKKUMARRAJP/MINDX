from pydantic import BaseModel
from typing import Optional, List, Any


# ── Reality Scanner ──────────────────────────────────────────────
class RealityObject(BaseModel):
    name: str
    description: str
    confidence: Optional[str] = None
    score: Optional[int] = 90  # Percentage 0-100
    location: Optional[str] = None
    bounding_box: Optional[List[float]] = None  # [ymin, xmin, ymax, xmax] 0-100 percentage


class LabelItem(BaseModel):
    name: str
    score: int  # Percentage 0-100
    category: Optional[str] = "General"


class ColorSwatch(BaseModel):
    hex: str
    name: str
    percentage: Optional[int] = None


class SafeSearchRating(BaseModel):
    adult: str = "Very Unlikely"
    spoof: str = "Very Unlikely"
    medical: str = "Very Unlikely"
    violence: str = "Very Unlikely"
    racy: str = "Very Unlikely"


class RealityScanResponse(BaseModel):
    objects: List[RealityObject]
    labels: List[LabelItem]
    explanation: str
    components: List[str]
    issues: List[str]
    suggested_actions: List[str]
    overall_assessment: str
    dominant_colors: Optional[List[ColorSwatch]] = []
    extracted_text: Optional[str] = None
    spatial_depth: Optional[str] = None
    lighting_condition: Optional[str] = None
    detected_scene_type: Optional[str] = None
    safe_search: Optional[SafeSearchRating] = None
    micro_features: Optional[List[LabelItem]] = []




# ── Second Brain ─────────────────────────────────────────────────
class GraphNode(BaseModel):
    id: str
    label: str
    type: str          # requirement | component | dependency | risk | gap | action
    description: Optional[str] = None


class GraphEdge(BaseModel):
    source: str
    target: str
    label: Optional[str] = None


class KnowledgeResponse(BaseModel):
    nodes: List[GraphNode]
    edges: List[GraphEdge]
    gaps: List[str]
    next_actions: List[str]
    summary: str


# ── App Builder ──────────────────────────────────────────────────
class AppComponent(BaseModel):
    name: str
    purpose: str
    props: Optional[List[str]] = []


class AppBuilderResponse(BaseModel):
    app_name: str
    description: str
    components: List[AppComponent]
    code: str
    tech_stack: List[str]
    preview_hint: str


class ProjectSuggestion(BaseModel):
    id: str
    name: str
    category: str
    description: str
    problem_solved: str
    key_features: List[str]
    difficulty: str  # Beginner | Intermediate | Advanced
    why_useful: str
    prompt: str


class BuilderSuggestionsResponse(BaseModel):
    category: str
    suggestions: List[ProjectSuggestion]



# ── Verify / Project Diagnostics & Mentor ────────────────────────
class VerifyIndicator(BaseModel):
    label: str
    status: str    # clean | warning | suspicious
    detail: str


class ProjectIssue(BaseModel):
    title: str
    severity: str  # critical | warning | info
    location: Optional[str] = None
    explanation: str


class GuidedStep(BaseModel):
    step_number: int
    title: str
    instruction: str
    expected_result: Optional[str] = None
    tip: Optional[str] = None
    warning: Optional[str] = None
    code_or_wiring: Optional[str] = None


class VerifyResponse(BaseModel):
    # Legacy / Authenticity compatibility fields
    consistency_score: float = 0.0   # 0.0 – 1.0
    context_score: float = 0.0
    indicators: List[VerifyIndicator] = []
    summary: str
    verdict: str
    disclaimer: str

    # Project Diagnostics & Guided Problem-Solving / Build-From-Scratch fields
    mode: str = "project"            # project | build | authenticity
    project_type: Optional[str] = None        # hardware | software | hybrid
    domain: Optional[str] = None              # e.g. "EEE / Power Electronics", "ECE / Embedded Systems", "Web App"
    project_title: Optional[str] = None
    health_score: Optional[int] = None        # 0 – 100
    detected_components: List[str] = []       # components, ICs, sensors, frameworks, libraries
    bom_or_prerequisites: List[str] = []      # Bill of Materials with ratings OR software prerequisites/packages
    architecture_overview: Optional[str] = None  # How the system works end-to-end
    root_cause: Optional[str] = None
    issues: List[ProjectIssue] = []
    guided_steps: List[GuidedStep] = []
    fix_snippet: Optional[str] = None         # copyable code, command, or wiring pinout table
    fix_snippet_label: Optional[str] = None   # e.g. "Arduino Fix Code", "Pinout / Wiring Guide", "Terminal Commands"
    verification_checks: List[str] = []
    safety_warning: Optional[str] = None
    follow_up_questions: List[str] = []


class VerifyGuideResponse(BaseModel):
    answer: str
    next_steps: List[str] = []
    code_or_wiring: Optional[str] = None
    status: str = "guiding"          # guiding | closer | resolved
    follow_up_questions: List[str] = []


# ── General Analyze ──────────────────────────────────────────────
class AnalyzeResponse(BaseModel):
    summary: str
    key_findings: List[str]
    suggested_modules: List[str]
    follow_up_questions: List[str]


# ── Nexus Notebook ────────────────────────────────────────────────
class NotebookNode(BaseModel):
    id: str
    title: str
    type: str          # concept | entity | topic | dependency | fact | gap
    description: Optional[str] = None
    sources: Optional[List[str]] = []      # source filenames that mention this node
    related_concepts: Optional[List[str]] = []  # ids of related nodes


class NotebookEdge(BaseModel):
    source: str
    target: str
    label: Optional[str] = None
    strength: Optional[float] = 1.0        # 0.0 – 1.0


class NotebookBuildResponse(BaseModel):
    nodes: List[NotebookNode]
    edges: List[NotebookEdge]
    summary: str
    key_themes: List[str]
    total_sources: int
    source_context: Optional[str] = ""


class NotebookActionResponse(BaseModel):
    action: str
    concept: str
    response: str
    sources_used: List[str]


class NotebookChatResponse(BaseModel):
    answer: str
    sources_used: List[str]
    follow_up_questions: List[str]


class SlideKeyTerm(BaseModel):
    term: str
    definition: str


class NotebookSlide(BaseModel):
    slide_number: int
    slide_type: str = "concept"     # title | concept | comparison | application | summary
    badge: Optional[str] = "CORE CONCEPT"
    title: str
    subtitle: Optional[str] = None
    overview: str
    bullet_points: List[str] = []
    key_terms: List[SlideKeyTerm] = []
    example_or_formula: Optional[str] = None
    takeaway: Optional[str] = None
    speaker_notes: Optional[str] = None
    sources: List[str] = []


class NotebookSlidesResponse(BaseModel):
    deck_title: str
    subtitle: Optional[str] = None
    slides: List[NotebookSlide]
    total_slides: int


class FlashcardItem(BaseModel):
    card_number: int
    topic: str = "Core Concept"
    difficulty: str = "Medium"      # Easy | Medium | Hard
    question: str
    hint: Optional[str] = None
    answer: str
    key_points: List[str] = []
    example_or_formula: Optional[str] = None
    memory_tip: Optional[str] = None


class NotebookFlashcardsResponse(BaseModel):
    deck_title: str
    cards: List[FlashcardItem]
    total_cards: int


class QuizQuestionItem(BaseModel):
    question_number: int
    topic: str = "Core Concept"
    difficulty: str = "Medium"      # Easy | Medium | Hard
    question_type: str = "Conceptual"  # Conceptual | Scenario | Application | Comparison | Troubleshooting
    question: str
    options: List[str]              # 4 distinct choices
    correct_index: int              # 0..3
    explanation: str


class NotebookQuizResponse(BaseModel):
    quiz_title: str
    questions: List[QuizQuestionItem]
    total_questions: int


# ── GitHub Repository Analysis ──────────────────────────────────
class GithubImportantFile(BaseModel):
    path: str
    purpose: str


class GithubComplexityScore(BaseModel):
    level: str  # Low | Medium | High | Enterprise
    explanation: str


class GithubRepoAnalysisResponse(BaseModel):
    repo_name: str
    owner: str
    url: str
    project_overview: str
    problem_solved: str
    features: List[str]
    tech_stack: List[str]
    folder_structure: str
    important_files: List[GithubImportantFile]
    architecture: str
    step_by_step_workflow: List[str]
    api_and_database: str
    ai_ml_components: str
    dependencies: List[str]
    setup_instructions: List[str]
    potential_issues: List[str]
    complexity_score: GithubComplexityScore
    suggested_improvements: List[str]
    extracted_files: Optional[List[dict]] = []
    raw_summary_context: Optional[str] = ""


class GithubAskResponse(BaseModel):
    answer: str
    follow_up_questions: List[str]


class GithubBuildAppResponse(BaseModel):
    app_name: str
    description: str
    components: List[AppComponent]
    code: str
    tech_stack: List[str]
    preview_hint: str
    repo_owner: str
    repo_name: str
    repo_url: str
    original_overview: str
    technologies_detected: List[str]
    features_extracted: List[str]
    files_analyzed_count: int
    files_analyzed: List[str]
    build_spec: str
    raw_summary_context: Optional[str] = ""


