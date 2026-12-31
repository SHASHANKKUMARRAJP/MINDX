import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'

const HERO_PREVIEWS = [
  {
    id: 'workspace',
    label: '⬡ Workspace',
    accent: '#00d4ff',
    title: 'PDF → Living Knowledge Mindmap',
    status: '32 Concepts Mapped · 100% Coverage',
    lines: [
      '▸ Parsed 24-page technical PDF across all units',
      '▸ Built expandable Mindmap Tree + Network Web',
      '▸ Generated 10-slide Deck, Flashcards & Pro Quiz',
    ],
    cta: 'Open Workspace',
    path: '/home',
  },
  {
    id: 'reality',
    label: '◎ Reality',
    accent: '#38bdf8',
    title: 'Dual-Lens AR Spatial Vision',
    status: '98.2% Detection Confidence',
    lines: [
      '▸ [01] Primary Subject & Micro-Features locked (1:1)',
      '▸ [02] Bounding boxes calibrated to viewport',
      '▸ [03] OCR text, palette & scene depth extracted',
    ],
    cta: 'Launch Scanner',
    path: '/reality',
  },
  {
    id: 'builder',
    label: '◈ Builder',
    accent: '#ec4899',
    title: 'Prompt / GitHub → Live Website',
    status: 'Multi-View SPA Ready in Sandbox',
    lines: [
      '▸ Synthesizing responsive Navbar + Hero + Views',
      '▸ Wiring search, filters, cart & localStorage state',
      '▸ Live Desktop & Mobile iframe preview active',
    ],
    cta: 'Open App Builder',
    path: '/builder',
  },
  {
    id: 'verify',
    label: '◉ Verify',
    accent: '#10b981',
    title: 'EEE/ECE & Software Debug Mentor',
    status: 'Root Cause Pinpointed · 4 Fix Steps',
    lines: [
      '▸ Detected: Missing common GND & 3.3V rail drop',
      '▸ Safety check: Disconnect supply before rewiring',
      '▸ Interactive step checklist + live mentor chat',
    ],
    cta: 'Diagnose Project',
    path: '/verify',
  },
]

const MODULE_SHOWCASE = [
  {
    id: 'workspace',
    path: '/home',
    title: 'Nexus Workspace & Notebook',
    subtitle: 'PDF Knowledge Graph · Slide Deck · Flashcards · Pro Quiz',
    badge: 'Knowledge Core',
    badgeColor: '#818cf8',
    icon: '⬡',
    image: '/images/nexus-workspace.jpg',
    fallbackImage: 'https://images.unsplash.com/photo-1639322537228-f710d846310a?auto=format&fit=crop&w=1200&q=80',
    desc: 'Turn dense PDFs, study notes, or public GitHub repos into an interactive Mindmap Tree, deep Slide Deck, active-recall Flashcards, and scenario-based Pro Quizzes.',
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
    title: 'Reality Scanner',
    subtitle: 'Vision Engine & 1:1 Spatial Bounding Boxes',
    badge: 'Vision Engine',
    badgeColor: '#00d4ff',
    icon: '◎',
    image: '/images/reality-scanner.jpg',
    fallbackImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
    desc: 'Snap or upload any real-world scene to detect primary objects, micro-features, dominant colors, and OCR text with pixel-locked bounding boxes.',
    features: [
      '1:1 Aspect-Locked Bounding Boxes',
      'Native Mobile Camera Capture',
      'Micro-Feature & Jewelry Detection',
      'OCR Text & Scene Depth Analysis',
    ],
  },
  {
    id: 'builder',
    path: '/builder',
    title: 'AI Web Application Builder',
    subtitle: 'Prompt & GitHub Repo to Live Interactive Website',
    badge: 'Code Engine',
    badgeColor: '#ec4899',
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
  {
    id: 'verify',
    path: '/verify',
    title: 'Project Verify & Debug Mentor',
    subtitle: 'EEE/ECE Hardware & Software Troubleshooting Guide',
    badge: 'Debug Mentor',
    badgeColor: '#10b981',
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
]

const METRICS = [
  { value: '4 Studios', label: 'UNIFIED WORKSPACES', accent: '#00d4ff' },
  { value: '100+', label: 'APP BLUEPRINTS', accent: '#ec4899' },
  { value: '1:1 AR', label: 'SPATIAL PRECISION', accent: '#818cf8' },
  { value: '24/7', label: 'HARDWARE & CODE MENTOR', accent: '#10b981' },
]

const PIPELINE = [
  { step: '01', title: 'Drop Anything', desc: 'PDFs, circuit photos, UI screenshots, prompts, or GitHub URLs.' },
  { step: '02', title: 'Multimodal Analysis', desc: 'Gemini Vision & reasoning extract structure, faults, and intent.' },
  { step: '03', title: 'Interactive Output', desc: 'Mindmaps, live sandboxed websites, slide decks, and fix guides.' },
  { step: '04', title: 'Iterate & Ship', desc: 'Refine in real time, export HTML/CSV, or verify fixes step by step.' },
]

export default function LandingPage() {
  const navigate = useNavigate()
  const [heroTab, setHeroTab] = useState('workspace')
  const [activeTab, setActiveTab] = useState('workspace')

  const activeHero = HERO_PREVIEWS.find(h => h.id === heroTab) || HERO_PREVIEWS[0]
  const activeModule = MODULE_SHOWCASE.find(m => m.id === activeTab) || MODULE_SHOWCASE[0]

  return (
    <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 font-inter w-full max-w-full overflow-x-clip">
      {/* Ambient Radial Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[min(920px,95vw)] h-[420px] rounded-full opacity-35 blur-3xl"
        style={{
          background: 'radial-gradient(circle at 50% 40%, rgba(0,212,255,0.28), rgba(124,58,237,0.22) 45%, transparent 72%)',
        }}
      />

      {/* ── HERO SECTION ───────────────────────────────────────────── */}
      <section className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center mb-14 sm:mb-20 pt-2">
        {/* Left: Copy + CTAs */}
        <div className="lg:col-span-6 space-y-5 sm:space-y-6 text-left">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-cyan-400/30 backdrop-blur-md"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] sm:text-xs font-outfit font-semibold tracking-wide text-cyan-200">
              MINDX Nexus 2026 · Multimodal AI Platform
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="font-outfit text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.08]"
            style={{ fontWeight: 900 }}
          >
            <span className="text-gradient-full">One AI Studio.</span>
            <br />
            <span className="text-white">Scan, Build &amp; Solve.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="text-white/65 text-sm sm:text-base lg:text-lg leading-relaxed font-inter max-w-xl"
          >
            Turn PDFs into living knowledge trees &amp; pro quizzes, scan physical reality in 1:1 AR, build complete interactive websites from a prompt or GitHub repo, and debug EEE/ECE or software projects step by step.
          </motion.p>

          {/* Primary Actions */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.15 }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1"
          >
            <button
              onClick={() => navigate('/home')}
              className="btn-nexus px-6 py-3.5 text-sm sm:text-base font-outfit font-bold flex items-center justify-center gap-2 shadow-xl shadow-cyan-500/20"
            >
              <span>🚀 Launch Workspace</span>
              <span>→</span>
            </button>
            <button
              onClick={() => navigate('/builder')}
              className="px-6 py-3.5 rounded-xl text-sm sm:text-base font-outfit font-semibold text-white/90 bg-white/[0.05] hover:bg-white/[0.09] border border-white/15 hover:border-pink-400/50 transition-all flex items-center justify-center gap-2"
            >
              <span>◈</span>
              <span>Build a Website</span>
            </button>
            <button
              onClick={() => navigate('/verify')}
              className="px-5 py-3.5 rounded-xl text-sm font-outfit font-semibold text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/30 transition-all flex items-center justify-center gap-1.5"
            >
              <span>◉</span>
              <span>Debug Project</span>
            </button>
          </motion.div>
        </div>

        {/* Right: Interactive Live Neural Command Console */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.12 }}
          className="lg:col-span-6 w-full min-w-0"
        >
          <div className="rounded-2xl sm:rounded-3xl p-[1px] bg-gradient-to-br from-cyan-400/45 via-purple-500/35 to-pink-500/40 shadow-[0_25px_80px_rgba(0,212,255,0.16)]">
            <div className="rounded-2xl sm:rounded-3xl bg-[#060c18]/95 backdrop-blur-2xl overflow-hidden">
              {/* Console Chrome Bar */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/[0.02]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                  <span className="ml-2 text-[11px] font-mono text-white/40">mindx-nexus-console</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  ● LIVE ENGINE
                </span>
              </div>

              {/* Interactive Mode Switcher inside Hero Console */}
              <div className="grid grid-cols-4 gap-1.5 p-2.5 bg-black/40 border-b border-white/10">
                {HERO_PREVIEWS.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setHeroTab(item.id)}
                    className={`py-2 px-1.5 rounded-xl text-[11px] sm:text-xs font-outfit font-semibold transition-all truncate ${
                      heroTab === item.id
                        ? 'bg-white/10 text-white border border-white/20 shadow-sm'
                        : 'text-white/45 hover:text-white/80'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Console Body */}
              <div className="p-5 sm:p-6 min-h-[250px] flex flex-col justify-between gap-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeHero.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-outfit text-lg sm:text-xl font-bold text-white">
                        {activeHero.title}
                      </h3>
                      <span
                        className="text-[10px] font-mono font-semibold px-2.5 py-1 rounded-full border"
                        style={{
                          color: activeHero.accent,
                          borderColor: `${activeHero.accent}45`,
                          background: `${activeHero.accent}15`,
                        }}
                      >
                        {activeHero.status}
                      </span>
                    </div>

                    <div className="space-y-2 rounded-xl bg-black/50 border border-white/10 p-3.5 font-mono text-xs">
                      {activeHero.lines.map((line, idx) => (
                        <div key={idx} className="text-white/80 leading-relaxed flex items-start gap-2">
                          <span style={{ color: activeHero.accent }}>●</span>
                          <span>{line}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <span className="text-[11px] font-outfit text-white/40">
                    Click any tab above to preview capabilities
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate(activeHero.path)}
                    className="px-4 py-2 rounded-xl text-xs font-outfit font-bold text-white transition-all shadow-lg"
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

      {/* ── BENTO METRICS STRIP ────────────────────────────────────── */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-16 sm:mb-20">
        {METRICS.map((m, i) => (
          <div
            key={i}
            className="rounded-2xl p-4 sm:p-5 bg-white/[0.03] border border-white/10 hover:border-white/20 transition-all text-center relative overflow-hidden"
          >
            <div
              className="font-outfit text-2xl sm:text-3xl font-extrabold mb-1"
              style={{ color: m.accent }}
            >
              {m.value}
            </div>
            <div className="text-[10px] sm:text-xs font-outfit font-semibold tracking-widest text-white/45 uppercase">
              {m.label}
            </div>
          </div>
        ))}
      </section>

      {/* ── INTERACTIVE STUDIO EXPLORER ────────────────────────────── */}
      <section className="mb-16 sm:mb-24">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <span className="text-xs font-outfit text-cyan-400 uppercase tracking-widest font-bold block mb-2">
            Inside The Platform
          </span>
          <h2 className="font-outfit text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white">
            Four Specialized AI Studios
          </h2>
          <p className="text-white/50 text-sm sm:text-base mt-2">
            Switch tabs to inspect live capabilities across every workspace.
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
                  ? 'bg-white/10 text-white border-cyan-400/50 shadow-lg shadow-cyan-500/10'
                  : 'bg-white/[0.02] text-white/50 hover:text-white/85 border-white/10'
              }`}
            >
              <span style={{ color: mod.badgeColor }}>{mod.icon}</span>
              <span>{mod.title}</span>
            </button>
          ))}
        </div>

        {/* Active Studio Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeModule.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.25 }}
            className="rounded-3xl p-5 sm:p-8 bg-white/[0.03] border border-white/10 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center"
          >
            <div className="lg:col-span-6 space-y-5 text-left">
              <div
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-outfit font-bold uppercase tracking-wider"
                style={{
                  background: `${activeModule.badgeColor}18`,
                  color: activeModule.badgeColor,
                  border: `1px solid ${activeModule.badgeColor}40`,
                }}
              >
                <span>{activeModule.icon}</span>
                <span>{activeModule.badge}</span>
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
                    className="flex items-center gap-2 text-xs sm:text-sm text-white/85 bg-white/[0.03] border border-white/[0.06] rounded-xl px-3 py-2"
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
                  <span>Open {activeModule.title}</span>
                  <span>→</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 w-full">
              <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-black/80 group h-[260px] sm:h-[340px] lg:h-[380px]">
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
                <div className="absolute inset-0 bg-gradient-to-t from-[#050a12] via-black/30 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-black/70 border border-white/15 backdrop-blur-md text-xs font-outfit font-semibold text-white">
                    {activeModule.badge} · Ready
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate(activeModule.path)}
                    className="px-4 py-1.5 rounded-full text-xs font-outfit font-bold text-white shadow-lg"
                    style={{ background: `linear-gradient(135deg, ${activeModule.badgeColor}, #00d4ff)` }}
                  >
                    Launch ↗
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* ── 4-CARD SYMMETRICAL BENTO GRID ──────────────────────────── */}
      <section className="mb-16 sm:mb-20">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <h2 className="font-outfit text-2xl sm:text-3xl md:text-4xl font-extrabold text-white">
            Jump Directly Into Any Studio
          </h2>
          <p className="text-white/45 text-xs sm:text-sm mt-2">
            Every workspace runs seamlessly on both desktop and mobile.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {MODULE_SHOWCASE.map(mod => (
            <motion.div
              key={mod.id}
              whileHover={{ y: -4 }}
              onClick={() => navigate(mod.path)}
              className="rounded-2xl p-5 sm:p-6 bg-white/[0.03] border border-white/10 hover:border-cyan-400/40 transition-all cursor-pointer group text-left flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-xl"
                    style={{ background: `${mod.badgeColor}18`, border: `1px solid ${mod.badgeColor}35`, color: mod.badgeColor }}
                  >
                    {mod.icon}
                  </div>
                  <span
                    className="text-[11px] font-outfit font-bold px-3 py-1 rounded-full"
                    style={{ background: `${mod.badgeColor}18`, color: mod.badgeColor, border: `1px solid ${mod.badgeColor}35` }}
                  >
                    {mod.badge}
                  </span>
                </div>
                <h3 className="font-outfit text-xl font-bold text-white mb-1 group-hover:text-cyan-300 transition-colors">
                  {mod.title}
                </h3>
                <p className="text-white/55 text-xs sm:text-sm leading-relaxed">
                  {mod.desc}
                </p>
              </div>

              <div className="relative rounded-xl overflow-hidden h-40 border border-white/10 bg-black/70">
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
                  <span style={{ color: mod.badgeColor }}>Enter Studio</span>
                  <span className="text-white/75 group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── 4-STEP PIPELINE STRIP ──────────────────────────────────── */}
      <section className="mb-16 sm:mb-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PIPELINE.map(item => (
            <div key={item.step} className="rounded-2xl p-5 bg-white/[0.025] border border-white/10 text-left">
              <span className="font-mono text-xs font-bold text-cyan-400 block mb-2">{item.step}</span>
              <h3 className="font-outfit text-base font-bold text-white mb-1">{item.title}</h3>
              <p className="text-xs text-white/50 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── FINAL CTA BANNER ───────────────────────────────────────── */}
      <section className="rounded-3xl p-[1px] bg-gradient-to-r from-cyan-500/40 via-purple-500/40 to-pink-500/40">
        <div className="rounded-3xl bg-[#070d1a]/95 p-7 sm:p-12 text-center space-y-4">
          <h2 className="font-outfit text-2xl sm:text-4xl font-black text-gradient-full">
            Ready to Build, Scan &amp; Solve with MINDX?
          </h2>
          <p className="text-white/60 text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
            Upload a PDF, snap a circuit or UI photo, or describe any website idea — everything runs inside one cohesive multimodal workspace.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3">
            <button
              onClick={() => navigate('/home')}
              className="btn-nexus px-8 py-3.5 text-sm sm:text-base font-outfit font-bold inline-flex items-center justify-center gap-2"
            >
              <span>✦ Start Now</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
