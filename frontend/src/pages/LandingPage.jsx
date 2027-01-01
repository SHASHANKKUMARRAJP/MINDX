import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'

const HERO_PREVIEWS = [
  {
    id: 'workspace',
    label: '⬡ Workspace',
    code: 'SYS.CORE // 01',
    accent: '#00d4ff',
    title: 'PDF → Living Knowledge Mindmap',
    status: '32 NODES · FULL COVERAGE',
    metric: '99.4%',
    metricLabel: 'TOPIC RECALL',
    lines: [
      '▸ Parsed multi-unit technical PDF from start to finish',
      '▸ Rendered interactive Mindmap Tree + Network Web',
      '▸ Synthesized 10-slide Deck, Flashcards & Pro Quiz',
    ],
    cta: 'Enter Workspace',
    path: '/home',
  },
  {
    id: 'reality',
    label: '◎ Reality',
    code: 'AR.VISION // 02',
    accent: '#38bdf8',
    title: 'Dual-Lens Spatial Vision HUD',
    status: '1:1 AR LOCK ACTIVE',
    metric: '98.2%',
    metricLabel: 'LOCK CONFIDENCE',
    lines: [
      '▸ Locked bounding boxes to exact aspect-ratio frame',
      '▸ Extracted micro-features, labels & scene depth',
      '▸ Decoded OCR text & dominant color telemetry',
    ],
    cta: 'Launch Scanner',
    path: '/reality',
  },
  {
    id: 'verify',
    label: '◉ Verify',
    code: 'DEBUG.AI // 03',
    accent: '#10b981',
    title: 'EEE/ECE & Code Debug Mentor',
    status: 'FAULT TRACE ARMED',
    metric: 'STEP 1/4',
    metricLabel: 'GUIDED SOLVE',
    lines: [
      '▸ Inspected circuit rails: common GND & 3.3V check',
      '▸ Flagged polarity & safety checklist before power-on',
      '▸ Live mentor chat + re-check photo channel open',
    ],
    cta: 'Diagnose Project',
    path: '/verify',
  },
  {
    id: 'builder',
    label: '◈ Builder',
    code: 'SYNTH.UI // 04',
    accent: '#ec4899',
    title: 'Prompt / GitHub → Live Website',
    status: '8K TOKEN ENGINE READY',
    metric: '60 FPS',
    metricLabel: 'SANDBOX RUNTIME',
    lines: [
      '▸ Assembled multi-view SPA with responsive navigation',
      '▸ Wired live search, filters, cart & localStorage state',
      '▸ Desktop & Mobile viewport switcher armed',
    ],
    cta: 'Open Builder',
    path: '/builder',
  },
]

const MODULE_SHOWCASE = [
  {
    id: 'workspace',
    path: '/home',
    code: 'MOD_01',
    title: 'Nexus Workspace & Notebook',
    subtitle: 'PDF Knowledge Graph · Slide Deck · Flashcards · Pro Quiz',
    badge: 'Knowledge Core',
    badgeColor: '#818cf8',
    telemetry: 'FULL-PDF TREE',
    icon: '⬡',
    image: '/images/nexus-workspace.jpg',
    fallbackImage: 'https://images.unsplash.com/photo-1639322537228-f710d846310a?auto=format&fit=crop&w=1200&q=80',
    desc: 'Transform dense PDFs, research notes, or public GitHub repos into an interactive Mindmap Tree, deep Slide Deck, active-recall Flashcards, and scenario-based Pro Quizzes.',
    features: [
      'Full-PDF Topic Tree & Network Web',
      'AI Slide Deck with Speaker Notes',
      'Active-Recall Flashcards & Hints',
      'Scenario-Based Pro Assessment Quiz',
    ],
  },
  {
    id: 'reality',
    path: '/reality',
    code: 'MOD_02',
    title: 'Reality Scanner',
    subtitle: 'Vision Engine & 1:1 Spatial Bounding Boxes',
    badge: 'Vision Engine',
    badgeColor: '#00d4ff',
    telemetry: '1:1 AR LOCK',
    icon: '◎',
    image: '/images/reality-scanner.jpg',
    fallbackImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
    desc: 'Snap or upload any physical scene to detect objects, micro-features, dominant colors, and OCR text with pixel-locked spatial bounding boxes.',
    features: [
      '1:1 Aspect-Locked Bounding Boxes',
      'Native Mobile Camera Capture',
      'Micro-Feature & Detail Detection',
      'OCR Text & Scene Depth Analysis',
    ],
  },
  {
    id: 'verify',
    path: '/verify',
    code: 'MOD_03',
    title: 'Project Verify & Debug Mentor',
    subtitle: 'EEE/ECE Hardware & Software Troubleshooting Guide',
    badge: 'Debug Mentor',
    badgeColor: '#10b981',
    telemetry: 'GUIDED SOLVE',
    icon: '◉',
    image: '/images/project-verify.jpg',
    fallbackImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
    desc: 'Upload any breadboard, PCB, Arduino/ESP32 setup, or software error screenshot to diagnose faults, follow step-by-step fix checklists, and chat with a live mentor.',
    features: [
      'EEE / ECE Hardware Fault Diagnosis',
      'Software / App Build & API Fixes',
      'Checkable Step-by-Step Fix Guide',
      'Live Mentor Chat + Re-Check Photo',
    ],
  },
  {
    id: 'builder',
    path: '/builder',
    code: 'MOD_04',
    title: 'AI Web Application Builder',
    subtitle: 'Prompt & GitHub Repo to Live Interactive Website',
    badge: 'Code Engine',
    badgeColor: '#ec4899',
    telemetry: 'MULTI-VIEW SPA',
    icon: '◈',
    image: '/images/app-builder.jpg',
    fallbackImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
    desc: 'Generate complete multi-view websites from a prompt, 100+ Discover blueprints, or any public GitHub repository — testable live in Desktop & Mobile sandboxes.',
    features: [
      '5 Flagship Architecture Presets',
      '100+ Discover & Build Blueprints',
      'Live Desktop & Mobile Sandbox',
      'Full Source Code Export & Refine',
    ],
  },
]

const QUICK_ROUTES = [
  { label: 'Map a PDF into a Mindmap', path: '/home', accent: '#818cf8' },
  { label: 'Scan a real-world object', path: '/reality', accent: '#00d4ff' },
  { label: 'Fix or build any EEE/ECE or app', path: '/verify', accent: '#10b981' },
  { label: 'Build a full interactive website', path: '/builder', accent: '#ec4899' },
]

const PIPELINE = [
  { step: '01', code: 'INGEST', title: 'Multimodal Input', desc: 'Drop PDFs, circuit photos, UI screenshots, prompts, or GitHub URLs.' },
  { step: '02', code: 'REASON', title: 'Neural Synthesis', desc: 'Gemini Vision & reasoning map architecture, concepts, and root causes.' },
  { step: '03', code: 'RENDER', title: 'Interactive Output', desc: 'Live mindmaps, sandboxed websites, rich decks, and step-by-step guides.' },
  { step: '04', code: 'VERIFY', title: 'Iterate & Ship', desc: 'Refine in real time, export code/CSV, or verify hardware & app fixes.' },
]

const USE_CASES = [
  {
    tag: 'STUDENTS & RESEARCHERS',
    accent: '#818cf8',
    title: 'Master Dense PDFs Faster',
    desc: 'Upload full-semester lecture PDFs or research papers. MINDX maps every unit from start to finish into an interactive Mindmap Tree, 10-slide presentation deck with speaker notes, active-recall flashcards, and scenario-based pro quizzes.',
    bullets: ['Covers every chapter & unit', 'Speaker & exam revision notes', 'Missed-question review'],
    path: '/home',
  },
  {
    tag: 'EEE / ECE HARDWARE MAKERS',
    accent: '#10b981',
    title: 'Debug Circuits & PCBs Visually',
    desc: 'Snap a photo of your breadboard, Arduino/ESP32 wiring, solar controller, or PCB. Project Verify pinpoints missing common GND, reversed polarity, and voltage rail drops — then guides you step by step with safety warnings.',
    bullets: ['Multimeter & rail checks', 'Checkable fix steps', 'Re-check photo in mentor chat'],
    path: '/verify',
  },
  {
    tag: 'DEVELOPERS & FOUNDERS',
    accent: '#ec4899',
    title: 'Prompt or Repo to Live Website',
    desc: 'Describe an idea, pick from 100+ Discover blueprints, or paste a public GitHub URL. MINDX synthesizes a complete multi-view interactive website you can test in Desktop & Mobile viewports and export as standalone HTML.',
    bullets: ['5 flagship architecture presets', 'Interactive cart, forms & charts', '1-click HTML export'],
    path: '/builder',
  },
  {
    tag: 'VISION & FIELD ANALYSIS',
    accent: '#00d4ff',
    title: '1:1 Spatial Object & OCR Scan',
    desc: 'Use your phone camera or upload high-res images to detect primary objects, micro-features, dominant color palettes, and embedded text with aspect-locked bounding boxes.',
    bullets: ['Zero-overflow mobile framing', 'Tap-to-inspect bounding boxes', 'Scene depth & lighting telemetry'],
    path: '/reality',
  },
]

const ENGINE_SPECS = [
  {
    code: 'SPEC_01',
    title: 'Multimodal Vision Core',
    accent: '#00d4ff',
    desc: 'Processes full-frame images and dual-lens crops for hardware pins, micro-features, UI errors, and OCR extraction without clipping critical edge components.',
    specs: ['Aspect-Locked Viewfinder', 'Full-Frame Circuit Inspection', 'Confidence & Spatial Telemetry'],
  },
  {
    code: 'SPEC_02',
    title: 'Graph & Study Synthesis',
    accent: '#818cf8',
    desc: 'Extracts text across all PDF pages using PyMuPDF, builds hierarchical Mindmap Trees + 2D force networks, and generates grounded slides, flashcards, and pro exams.',
    specs: ['Start-Middle-End PDF Sampling', 'Cursor & Pinch-Zoom Canvas', 'Source-Grounded Q&A Chat'],
  },
  {
    code: 'SPEC_03',
    title: 'Live Sandbox & Resilient API',
    accent: '#ec4899',
    desc: '8K-token raw HTML/CSS/JS website synthesis paired with isolated iframe sandboxing, Desktop/Mobile preview toggles, and defensive FastAPI fallbacks.',
    specs: ['Sandboxed Live Preview', 'GitHub Repo Cloning', 'Zero-Crash Fallback Engine'],
  },
]

const FAQS = [
  {
    q: 'What types of files and inputs does MINDX Nexus support?',
    a: 'You can upload multi-page PDFs, Markdown/code files, photos from your mobile camera or gallery (breadboards, PCBs, circuits, real-world scenes, UI error screenshots), text prompts, and public GitHub repository URLs.',
  },
  {
    q: 'How does Project Verify help with EEE/ECE hardware and software bugs?',
    a: 'Upload a photo of your circuit or app error and optionally describe the symptom. Project Verify identifies the components or stack, highlights probable root causes (like missing common GND, 3.3V/5V mismatches, CORS errors, or build failures), and gives a checkable step-by-step fix guide plus a live follow-up mentor chat.',
  },
  {
    q: 'Can I export the websites generated by AI App Builder?',
    a: 'Yes. Every generated website is a self-contained HTML5/CSS3/JavaScript file. You can test it live in Desktop or Mobile viewports, open it fullscreen, copy the source code, or download the `.html` file directly.',
  },
  {
    q: 'Does the Workspace Mindmap cover the entire PDF?',
    a: 'Yes. The extractor samples across the beginning, middle, and end of long PDFs and expands all parent topic branches by default so you can pan, pinch-zoom, and inspect every unit and sub-concept.',
  },
  {
    q: 'Is MINDX Nexus optimized for mobile phones?',
    a: 'Yes. Every studio supports mobile viewports with native rear-camera capture, touch-pan and pinch-zoom on knowledge graphs, aspect-locked image frames, and a docked bottom navigation bar.',
  },
]

export default function LandingPage() {
  const navigate = useNavigate()
  const [heroTab, setHeroTab] = useState('workspace')
  const [activeTab, setActiveTab] = useState('workspace')
  const [openFaq, setOpenFaq] = useState(0)
  const [mousePos, setMousePos] = useState({ x: 50, y: 20 })

  const activeHero = HERO_PREVIEWS.find(h => h.id === heroTab) || HERO_PREVIEWS[0]
  const activeModule = MODULE_SHOWCASE.find(m => m.id === activeTab) || MODULE_SHOWCASE[0]

  const handleMouseMove = e => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = Math.round(((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100)
    const y = Math.round(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100)
    setMousePos({ x, y })
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-8 font-inter w-full max-w-full overflow-x-clip"
    >
      {/* Dynamic Cursor-Tracking Cyber Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-500 hidden md:block"
        style={{
          background: `radial-gradient(620px circle at ${mousePos.x}% ${mousePos.y}%, rgba(0, 212, 255, 0.08), rgba(124, 58, 237, 0.05) 38%, transparent 70%)`,
        }}
      />

      {/* Top HUD Telemetry Bar */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-6 sm:mb-8 px-3.5 py-2 rounded-xl bg-white/[0.025] border border-white/[0.08] backdrop-blur-md text-[10px] sm:text-[11px] font-mono text-white/50"
      >
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#10b981]" />
          <span className="text-emerald-300 font-semibold">SYS.ONLINE</span>
          <span className="hidden sm:inline text-white/25">//</span>
          <span className="hidden sm:inline">MULTIMODAL_NEXUS_V2.6</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-cyan-300/80">4 STUDIOS ACTIVE</span>
          <span className="hidden sm:inline text-white/25">|</span>
          <span className="hidden sm:inline text-purple-300/80">GEMINI VISION + CODE</span>
        </div>
      </motion.div>

      {/* ── HERO SECTION ───────────────────────────────────────────── */}
      <section className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center mb-12 sm:mb-16">
        {/* Left: Futuristic Typography & Quick Launcher */}
        <div className="lg:col-span-6 space-y-5 sm:space-y-6 text-left">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/35 backdrop-blur-md"
          >
            <span className="text-cyan-300 text-xs">✦</span>
            <span className="text-[11px] sm:text-xs font-outfit font-bold tracking-wider uppercase text-cyan-200">
              Next-Gen Multimodal Command Center
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="font-outfit text-4xl sm:text-5xl lg:text-[3.85rem] tracking-tight leading-[1.04]"
            style={{ fontWeight: 900 }}
          >
            <span className="text-gradient-full">THINK. SCAN.</span>
            <br />
            <span className="text-white">BUILD &amp; SOLVE.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="text-white/65 text-sm sm:text-base lg:text-[17px] leading-relaxed font-inter max-w-xl"
          >
            A unified neural workspace that turns PDFs into living knowledge trees &amp; pro quizzes, scans physical scenes in 1:1 AR, builds complete websites from prompts or GitHub repos, and debugs EEE/ECE &amp; software projects step by step.
          </motion.p>

          {/* Primary CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.15 }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          >
            <button
              onClick={() => navigate('/home')}
              className="btn-nexus px-6 py-3.5 text-sm sm:text-base font-outfit font-bold flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(0,212,255,0.28)]"
            >
              <span>🚀 Launch Workspace</span>
              <span>→</span>
            </button>
            <button
              onClick={() => navigate('/builder')}
              className="px-6 py-3.5 rounded-xl text-sm sm:text-base font-outfit font-semibold text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 hover:border-pink-400/60 transition-all flex items-center justify-center gap-2"
            >
              <span className="text-pink-400">◈</span>
              <span>Build a Website</span>
            </button>
            <button
              onClick={() => navigate('/verify')}
              className="px-5 py-3.5 rounded-xl text-sm font-outfit font-semibold text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/35 transition-all flex items-center justify-center gap-1.5"
            >
              <span>◉</span>
              <span>Debug Project</span>
            </button>
          </motion.div>

          {/* Quick-Launch Intent Pills */}
          <div className="pt-1">
            <p className="text-[10px] font-mono uppercase tracking-widest text-white/35 mb-2">
              Quick Mission Select
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_ROUTES.map(q => (
                <button
                  key={q.path}
                  type="button"
                  onClick={() => navigate(q.path)}
                  className="text-[11px] font-outfit px-3 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-white/70 hover:text-white transition-all flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: q.accent }} />
                  <span>{q.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Holographic Neural Core + Live Telemetry HUD Console */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.12 }}
          className="lg:col-span-6 w-full min-w-0 relative"
        >
          {/* Ambient Halo behind Console */}
          <div
            aria-hidden="true"
            className="absolute -inset-4 rounded-3xl opacity-45 blur-2xl pointer-events-none"
            style={{
              background: `radial-gradient(circle at 60% 40%, ${activeHero.accent}40, rgba(124,58,237,0.25) 55%, transparent 78%)`,
            }}
          />

          <div className="relative rounded-2xl sm:rounded-3xl p-[1px] bg-gradient-to-br from-cyan-400/50 via-purple-500/40 to-pink-500/45 shadow-[0_25px_90px_rgba(0,212,255,0.18)]">
            <div className="rounded-2xl sm:rounded-3xl bg-[#050a14]/95 backdrop-blur-2xl overflow-hidden relative">
              {/* Subtle Scanline Texture */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.04]"
                style={{
                  backgroundImage: 'repeating-linear-gradient(0deg, #fff 0px, #fff 1px, transparent 1px, transparent 4px)',
                }}
              />

              {/* Console Top Chrome */}
              <div className="relative z-10 flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/[0.02]">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                  </div>
                  <span className="text-[11px] font-mono text-white/45 ml-1">
                    {activeHero.code}
                  </span>
                </div>
                <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  LIVE TELEMETRY
                </span>
              </div>

              {/* Studio Mode Tabs */}
              <div className="relative z-10 grid grid-cols-4 gap-1.5 p-2.5 bg-black/50 border-b border-white/10">
                {HERO_PREVIEWS.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setHeroTab(item.id)}
                    className={`py-2 px-1.5 rounded-xl text-[11px] sm:text-xs font-outfit font-semibold transition-all truncate border ${
                      heroTab === item.id
                        ? 'bg-white/10 text-white border-white/25 shadow-md'
                        : 'text-white/45 hover:text-white/80 border-transparent'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Console Body + Animated Signal Waveform */}
              <div className="relative z-10 p-5 sm:p-6 min-h-[290px] flex flex-col justify-between gap-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeHero.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span
                          className="text-[10px] font-mono font-bold px-2 py-0.5 rounded border inline-block mb-2"
                          style={{
                            color: activeHero.accent,
                            borderColor: `${activeHero.accent}45`,
                            background: `${activeHero.accent}15`,
                          }}
                        >
                          {activeHero.status}
                        </span>
                        <h3 className="font-outfit text-lg sm:text-xl font-extrabold text-white">
                          {activeHero.title}
                        </h3>
                      </div>

                      {/* Telemetry Metric Readout */}
                      <div className="text-right flex-shrink-0 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10">
                        <div className="font-mono text-base sm:text-lg font-bold" style={{ color: activeHero.accent }}>
                          {activeHero.metric}
                        </div>
                        <div className="text-[9px] font-mono text-white/40 tracking-wider">
                          {activeHero.metricLabel}
                        </div>
                      </div>
                    </div>

                    {/* Signal Trace Lines */}
                    <div className="space-y-2 rounded-xl bg-black/60 border border-white/10 p-3.5 font-mono text-xs">
                      {activeHero.lines.map((line, idx) => (
                        <div key={idx} className="text-white/85 leading-relaxed flex items-start gap-2">
                          <span style={{ color: activeHero.accent }}>●</span>
                          <span>{line}</span>
                        </div>
                      ))}
                    </div>

                    {/* Animated Neural Waveform Bar */}
                    <div className="flex items-center gap-1.5 h-6 px-1">
                      {[35, 65, 45, 90, 55, 100, 70, 40, 85, 60, 95, 50, 75, 45, 80, 60].map((h, i) => (
                        <motion.div
                          key={i}
                          animate={{ height: [`${Math.max(20, h * 0.45)}%`, `${h}%`, `${Math.max(25, h * 0.5)}%`] }}
                          transition={{ duration: 1.4 + (i % 4) * 0.25, repeat: Infinity, ease: 'easeInOut' }}
                          className="flex-1 rounded-full opacity-75"
                          style={{ backgroundColor: activeHero.accent }}
                        />
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="flex items-center justify-between pt-3 border-t border-white/10">
                  <span className="text-[11px] font-mono text-white/40">
                    READY FOR EXECUTION
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate(activeHero.path)}
                    className="px-4 py-2 rounded-xl text-xs font-outfit font-bold text-white transition-all shadow-lg hover:scale-[1.02]"
                    style={{ background: `linear-gradient(135deg, ${activeHero.accent}, #7c3aed)` }}
                  >
                    {activeHero.cta} →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── INTERACTIVE STUDIO EXPLORER ────────────────────────────── */}
      <section className="relative z-10 mb-16 sm:mb-24">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest font-bold block mb-2">
            // NEURAL ARCHITECTURE
          </span>
          <h2 className="font-outfit text-3xl sm:text-4xl lg:text-5xl font-black text-white">
            Four Autonomous AI Studios
          </h2>
          <p className="text-white/50 text-sm sm:text-base mt-2">
            Select a module to inspect its visual engine and core capabilities.
          </p>
        </div>

        {/* Studio Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-7">
          {MODULE_SHOWCASE.map(mod => (
            <button
              key={mod.id}
              type="button"
              onClick={() => setActiveTab(mod.id)}
              className={`px-4 py-2.5 rounded-xl font-outfit font-semibold text-xs sm:text-sm transition-all flex items-center gap-2 border ${
                activeTab === mod.id
                  ? 'bg-white/10 text-white border-cyan-400/60 shadow-[0_0_24px_rgba(0,212,255,0.15)]'
                  : 'bg-white/[0.02] text-white/50 hover:text-white/85 border-white/10'
              }`}
            >
              <span style={{ color: mod.badgeColor }}>{mod.icon}</span>
              <span>{mod.title}</span>
            </button>
          ))}
        </div>

        {/* Active Studio HUD Panel */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeModule.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.25 }}
            className="relative rounded-3xl p-5 sm:p-8 bg-white/[0.03] border border-white/10 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center overflow-hidden"
          >
            {/* HUD Corner Reticles */}
            <span className="pointer-events-none absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 rounded-tl" style={{ borderColor: activeModule.badgeColor }} />
            <span className="pointer-events-none absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 rounded-tr" style={{ borderColor: activeModule.badgeColor }} />
            <span className="pointer-events-none absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 rounded-bl" style={{ borderColor: activeModule.badgeColor }} />
            <span className="pointer-events-none absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 rounded-br" style={{ borderColor: activeModule.badgeColor }} />

            <div className="lg:col-span-6 space-y-5 text-left">
              <div className="flex flex-wrap items-center gap-2">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-outfit font-bold uppercase tracking-wider"
                  style={{
                    background: `${activeModule.badgeColor}18`,
                    color: activeModule.badgeColor,
                    border: `1px solid ${activeModule.badgeColor}45`,
                  }}
                >
                  <span>{activeModule.icon}</span>
                  <span>{activeModule.badge}</span>
                </div>
                <span className="text-[11px] font-mono text-white/40">{activeModule.code} // {activeModule.telemetry}</span>
              </div>

              <div>
                <h3 className="font-outfit text-2xl sm:text-3xl font-extrabold text-white mb-1.5">
                  {activeModule.title}
                </h3>
                <p className="text-xs sm:text-sm font-outfit text-cyan-300/85 mb-3">
                  {activeModule.subtitle}
                </p>
                <p className="text-white/65 text-sm sm:text-base leading-relaxed font-inter">
                  {activeModule.desc}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3 border-t border-white/10">
                {activeModule.features.map((feat, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 text-xs sm:text-sm text-white/85 bg-white/[0.03] border border-white/[0.07] rounded-xl px-3 py-2.5"
                  >
                    <span style={{ color: activeModule.badgeColor }} className="font-bold">✓</span>
                    <span className="truncate">{feat}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate(activeModule.path)}
                  className="btn-nexus px-6 py-3.5 text-sm sm:text-base font-outfit font-bold flex items-center justify-center gap-2 w-full sm:w-auto"
                  style={{ background: `linear-gradient(135deg, ${activeModule.badgeColor}, #00d4ff)` }}
                >
                  <span>Launch {activeModule.title}</span>
                  <span>→</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 w-full">
              <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-black/80 group h-[260px] sm:h-[340px] lg:h-[390px]">
                <img
                  src={activeModule.image}
                  alt={activeModule.title}
                  onError={e => {
                    if (activeModule.fallbackImage && e.currentTarget.src !== activeModule.fallbackImage) {
                      e.currentTarget.src = activeModule.fallbackImage
                    }
                  }}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                />
                {/* Hover Scanner Sweep Line */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_16px_#00d4ff]" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050a12] via-black/30 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-black/75 border border-white/15 backdrop-blur-md text-xs font-mono text-white">
                    {activeModule.telemetry} · ACTIVE
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate(activeModule.path)}
                    className="px-4 py-1.5 rounded-full text-xs font-outfit font-bold text-white shadow-lg"
                    style={{ background: `linear-gradient(135deg, ${activeModule.badgeColor}, #00d4ff)` }}
                  >
                    Enter ↗
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* ── 4-CARD HUD BENTO GRID ──────────────────────────────────── */}
      <section className="relative z-10 mb-16 sm:mb-20">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <h2 className="font-outfit text-2xl sm:text-3xl md:text-4xl font-black text-white">
            Direct Studio Access
          </h2>
          <p className="text-white/45 text-xs sm:text-sm mt-2">
            Engineered for desktop command centers and mobile field workflows.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {MODULE_SHOWCASE.map(mod => (
            <motion.div
              key={mod.id}
              whileHover={{ y: -5 }}
              onClick={() => navigate(mod.path)}
              className="relative rounded-2xl p-5 sm:p-6 bg-white/[0.03] border border-white/10 hover:border-cyan-400/50 transition-all cursor-pointer group text-left flex flex-col justify-between gap-4 overflow-hidden"
            >
              {/* Subtle top accent line */}
              <div
                aria-hidden="true"
                className="absolute top-0 inset-x-0 h-[2px] opacity-60 group-hover:opacity-100 transition-opacity"
                style={{ background: `linear-gradient(90deg, transparent, ${mod.badgeColor}, transparent)` }}
              />

              <div>
                <div className="flex items-center justify-between mb-3">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-xl"
                    style={{ background: `${mod.badgeColor}18`, border: `1px solid ${mod.badgeColor}40`, color: mod.badgeColor }}
                  >
                    {mod.icon}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-white/35">{mod.code}</span>
                    <span
                      className="text-[11px] font-outfit font-bold px-3 py-1 rounded-full"
                      style={{ background: `${mod.badgeColor}18`, color: mod.badgeColor, border: `1px solid ${mod.badgeColor}35` }}
                    >
                      {mod.badge}
                    </span>
                  </div>
                </div>
                <h3 className="font-outfit text-xl font-bold text-white mb-1 group-hover:text-cyan-300 transition-colors">
                  {mod.title}
                </h3>
                <p className="text-white/55 text-xs sm:text-sm leading-relaxed">
                  {mod.desc}
                </p>
              </div>

              <div className="relative rounded-xl overflow-hidden h-44 border border-white/10 bg-black/75">
                <img
                  src={mod.image}
                  alt={mod.title}
                  onError={e => {
                    if (mod.fallbackImage && e.currentTarget.src !== mod.fallbackImage) {
                      e.currentTarget.src = mod.fallbackImage
                    }
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050a12] via-black/25 to-transparent" />
                <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-xs font-outfit font-semibold">
                  <span className="font-mono text-[11px]" style={{ color: mod.badgeColor }}>{mod.telemetry}</span>
                  <span className="text-white/80 group-hover:translate-x-1 transition-transform">Open Studio →</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── 4-STEP PIPELINE ARCHITECTURE ───────────────────────────── */}
      <section className="relative z-10 mb-20 sm:mb-24">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest font-bold block mb-2">
            // WORKFLOW PIPELINE
          </span>
          <h2 className="font-outfit text-2xl sm:text-3xl md:text-4xl font-black text-white">
            From Raw Input to Working Output
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PIPELINE.map(item => (
            <div key={item.step} className="rounded-2xl p-5 bg-white/[0.025] border border-white/10 hover:border-white/20 transition-all text-left">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-bold text-cyan-400">{item.step}</span>
                <span className="font-mono text-[10px] text-white/35 px-2 py-0.5 rounded bg-white/5">{item.code}</span>
              </div>
              <h3 className="font-outfit text-base font-bold text-white mb-1">{item.title}</h3>
              <p className="text-xs text-white/50 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── BUILT FOR EVERY BUILDER (USE CASES) ────────────────────── */}
      <section className="relative z-10 mb-20 sm:mb-24">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-mono text-purple-300 uppercase tracking-widest font-bold block mb-2">
            // REAL-WORLD USE CASES
          </span>
          <h2 className="font-outfit text-2xl sm:text-3xl md:text-4xl font-black text-white">
            Built for Students, Engineers &amp; Makers
          </h2>
          <p className="text-white/50 text-xs sm:text-sm mt-2">
            Whether you are preparing for exams, wiring an embedded hardware project, or shipping a web app.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {USE_CASES.map((uc, i) => (
            <div
              key={i}
              className="rounded-2xl p-6 bg-white/[0.03] border border-white/10 hover:border-white/20 transition-all text-left flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <span
                  className="inline-block text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border"
                  style={{ color: uc.accent, borderColor: `${uc.accent}40`, background: `${uc.accent}14` }}
                >
                  {uc.tag}
                </span>
                <h3 className="font-outfit text-xl font-bold text-white">{uc.title}</h3>
                <p className="text-xs sm:text-sm text-white/60 leading-relaxed">{uc.desc}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {uc.bullets.map((b, idx) => (
                    <span key={idx} className="text-[11px] font-outfit px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.07] text-white/80">
                      ✓ {b}
                    </span>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate(uc.path)}
                className="text-xs font-outfit font-bold inline-flex items-center gap-1.5 pt-2 border-t border-white/10 text-left hover:underline"
                style={{ color: uc.accent }}
              >
                <span>Explore this workflow</span>
                <span>→</span>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* ── UNDER THE HOOD (TECHNICAL ARCHITECTURE) ────────────────── */}
      <section className="relative z-10 mb-20 sm:mb-24">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-mono text-emerald-300 uppercase tracking-widest font-bold block mb-2">
            // ENGINE ARCHITECTURE
          </span>
          <h2 className="font-outfit text-2xl sm:text-3xl md:text-4xl font-black text-white">
            Under the Hood
          </h2>
          <p className="text-white/50 text-xs sm:text-sm mt-2">
            Precision vision pipelines, full-document graph synthesis, and sandboxed code execution.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {ENGINE_SPECS.map((spec, i) => (
            <div key={i} className="rounded-2xl p-6 bg-[#070d1b]/80 border border-white/10 text-left space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold" style={{ color: spec.accent }}>{spec.code}</span>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: spec.accent }} />
              </div>
              <div>
                <h3 className="font-outfit text-lg font-bold text-white mb-1.5">{spec.title}</h3>
                <p className="text-xs sm:text-sm text-white/55 leading-relaxed">{spec.desc}</p>
              </div>
              <ul className="space-y-1.5 pt-3 border-t border-white/10">
                {spec.specs.map((s, idx) => (
                  <li key={idx} className="text-xs font-mono text-white/75 flex items-center gap-2">
                    <span style={{ color: spec.accent }}>▸</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ── FREQUENTLY ASKED QUESTIONS ─────────────────────────────── */}
      <section className="relative z-10 mb-20 sm:mb-24 max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest font-bold block mb-2">
            // FAQ
          </span>
          <h2 className="font-outfit text-2xl sm:text-3xl font-black text-white">
            Common Questions
          </h2>
        </div>

        <div className="space-y-3 text-left">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx
            return (
              <div
                key={idx}
                className={`rounded-2xl border transition-all ${
                  isOpen ? 'bg-white/[0.05] border-cyan-400/40' : 'bg-white/[0.025] border-white/10'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
                >
                  <span className="font-outfit text-sm sm:text-base font-semibold text-white/95">
                    {item.q}
                  </span>
                  <span className="font-mono text-cyan-300 text-lg flex-shrink-0">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-white/65 leading-relaxed border-t border-white/[0.06] pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {/* ── FINAL FUTURISTIC CTA BANNER ────────────────────────────── */}
      <section className="relative z-10 rounded-3xl p-[1px] bg-gradient-to-r from-cyan-500/50 via-purple-500/45 to-pink-500/50 shadow-[0_0_60px_rgba(0,212,255,0.12)]">
        <div className="rounded-3xl bg-[#060c18]/95 p-7 sm:p-12 text-center space-y-4 relative overflow-hidden">
          <span className="inline-block font-mono text-[11px] text-cyan-300/80 tracking-widest uppercase">
            // INITIALIZE YOUR WORKSPACE
          </span>
          <h2 className="font-outfit text-2xl sm:text-4xl font-black text-gradient-full">
            Ready to Build, Scan &amp; Solve with MINDX?
          </h2>
          <p className="text-white/60 text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
            Upload a PDF, snap an EEE/ECE circuit or UI screenshot, or describe any website idea — everything runs inside one unified multimodal command center.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3">
            <button
              onClick={() => navigate('/home')}
              className="btn-nexus px-8 py-3.5 text-sm sm:text-base font-outfit font-bold inline-flex items-center justify-center gap-2"
            >
              <span>✦ Initialize Workspace</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
