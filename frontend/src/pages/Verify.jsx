import { useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import { verifyContent, verifyGuideChat } from '../services/api'

const MODES = [
  { id: 'build', mode: 'build', domain: 'auto', icon: '📐', label: 'Build From Scratch' },
  { id: 'auto', mode: 'project', domain: 'auto', icon: '✦', label: 'Debug (Auto)' },
  { id: 'hardware', mode: 'project', domain: 'hardware', icon: '⚡', label: 'Hardware Debug' },
  { id: 'software', mode: 'project', domain: 'software', icon: '💻', label: 'Software Debug' },
  { id: 'authenticity', mode: 'authenticity', domain: 'auto', icon: '🛡️', label: 'Authenticity' },
]

const SYMPTOM_CHIPS = {
  build: [
    'Teach me step by step from scratch',
    'Give me full BOM & pinout wiring',
    'Include Arduino / ESP32 starter code',
    'Explain working principle for viva',
  ],
  auto: [
    'Circuit not powering on',
    'Sensor reading 0 / wrong value',
    'App build or runtime error',
    'API / CORS not working',
  ],
  hardware: [
    'LED / load not turning on',
    'ESP32 / Arduino keeps rebooting',
    'Motor driver not spinning',
    'Component getting hot / short',
    'Sensor gives 0 or noisy data',
  ],
  software: [
    'Build fails on Vite / Vercel',
    'CORS / 500 API error',
    'Blank screen / crash',
    'UI layout broken on mobile',
    'Undefined / null TypeError',
  ],
  authenticity: [
    'Check if image is edited',
    'Verify screenshot authenticity',
  ],
}

const STATUS_STYLE = {
  clean:      { tag: 'tag-green', icon: '✓', label: 'Clean' },
  warning:    { tag: 'tag-orange', icon: '⚠', label: 'Warning' },
  suspicious: { tag: 'tag-red', icon: '⛔', label: 'Suspicious' },
}

const ISSUE_STYLE = {
  critical: { color: '#f87171', bg: 'rgba(239,68,68,0.09)', border: 'rgba(239,68,68,0.3)', badge: 'CRITICAL', icon: '⛔' },
  warning:  { color: '#fbbf24', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.28)', badge: 'WARNING', icon: '⚠' },
  info:     { color: '#38bdf8', bg: 'rgba(56,189,248,0.08)', border: 'rgba(56,189,248,0.25)', badge: 'CHECK', icon: 'ℹ' },
}

const GUIDE_STATUS_BADGE = {
  resolved: { text: '✓ Likely Resolved', color: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30' },
  closer:   { text: '→ Getting Closer', color: 'text-cyan-300 bg-cyan-500/15 border-cyan-500/30' },
  guiding:  { text: '◎ Diagnosing', color: 'text-purple-300 bg-purple-500/15 border-purple-500/30' },
}

const verdictStyle = (v = '') => {
  const s = v.toLowerCase()
  if (s.includes('no anomal') || s.includes('healthy') || s.includes('ready') || s.includes('pass')) {
    return { color: '#10b981', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.25)' }
  }
  if (s.includes('possible') || s.includes('warning') || s.includes('offline') || s.includes('checklist')) {
    return { color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.25)' }
  }
  return { color: '#f87171', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.25)' }
}

const healthColor = (score = 0) => {
  if (score >= 80) return 'from-emerald-400 to-cyan-400'
  if (score >= 50) return 'from-amber-400 to-orange-400'
  return 'from-red-500 to-pink-500'
}

export default function Verify() {
  const [selectedMode, setSelectedMode] = useState('build')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [imageDimensions, setImageDimensions] = useState(null)
  const [textContent, setTextContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  // Interactive step-by-step & verification tracking
  const [completedSteps, setCompletedSteps] = useState({})
  const [checkedVerifications, setCheckedVerifications] = useState({})
  const [copiedId, setCopiedId] = useState(null)

  // Interactive follow-up mentor chat
  const [chatMessages, setChatMessages] = useState([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [chatFile, setChatFile] = useState(null)
  const [chatPreview, setChatPreview] = useState(null)

  const cameraInputRef = useRef(null)
  const galleryInputRef = useRef(null)
  const chatFileInputRef = useRef(null)
  const resultsRef = useRef(null)
  const chatEndRef = useRef(null)

  const activeConfig = MODES.find(m => m.id === selectedMode) || MODES[0]
  const isAuthenticity = activeConfig.mode === 'authenticity'

  const setSelectedFile = useCallback(f => {
    if (!f) return
    setFile(f)
    if (f.type.startsWith('image/')) setPreview(URL.createObjectURL(f))
    else setPreview(null)
    setImageDimensions(null)
    setResult(null)
    setCompletedSteps({})
    setCheckedVerifications({})
    setChatMessages([])
  }, [])

  const onDrop = useCallback(accepted => {
    setSelectedFile(accepted[0])
  }, [setSelectedFile])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept: { 'image/*': [], 'text/*': [] },
  })

  const handleCopy = async (text, id) => {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 1800)
  }

  const handleVerify = async () => {
    if (!file && !textContent.trim()) return
    setLoading(true)
    setError(null)
    setCompletedSteps({})
    setCheckedVerifications({})
    setChatMessages([])
    try {
      const data = await verifyContent(file, textContent, activeConfig.mode, activeConfig.domain)
      setResult(data)
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      }, 150)
    } catch (err) {
      setError(err.response?.data?.detail || 'Analysis failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const toggleStep = stepNum => {
    setCompletedSteps(prev => ({ ...prev, [stepNum]: !prev[stepNum] }))
  }

  const toggleVerification = idx => {
    setCheckedVerifications(prev => ({ ...prev, [idx]: !prev[idx] }))
  }

  const buildProjectContext = () => {
    if (!result) return ''
    const issuesList = (result.issues || []).map(i => `- [${i.severity}] ${i.title}: ${i.explanation}`).join('\n')
    const stepsList = (result.guided_steps || []).map(s => `Step ${s.step_number}: ${s.title} — ${s.instruction}`).join('\n')
    return [
      `Project: ${result.project_title || 'Unknown'} (${result.project_type || 'project'} / ${result.domain || 'general'})`,
      `User symptom: ${textContent || 'Not provided'}`,
      `Verdict: ${result.verdict}`,
      `Summary: ${result.summary}`,
      `Root Cause: ${result.root_cause || 'N/A'}`,
      `Components/Stack: ${(result.detected_components || []).join(', ')}`,
      issuesList ? `Issues:\n${issuesList}` : '',
      stepsList ? `Guided Steps:\n${stepsList}` : '',
    ].filter(Boolean).join('\n\n')
  }

  const handleSendChat = async (overrideMsg = null) => {
    const msg = (overrideMsg ?? chatInput).trim()
    if (!msg && !chatFile) return
    const displayMsg = msg || 'Please check this updated photo.'
    const attachedFile = chatFile
    const attachedPreview = chatPreview

    const userTurn = { role: 'user', text: displayMsg, imagePreview: attachedPreview }
    const historySnapshot = chatMessages.map(m => ({ role: m.role, text: m.text }))

    setChatMessages(prev => [...prev, userTurn])
    if (!overrideMsg) setChatInput('')
    setChatFile(null)
    setChatPreview(null)
    setChatLoading(true)

    try {
      const reply = await verifyGuideChat(displayMsg, buildProjectContext(), historySnapshot, attachedFile)
      setChatMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: reply.answer,
          next_steps: reply.next_steps || [],
          code_or_wiring: reply.code_or_wiring || null,
          status: reply.status || 'guiding',
          follow_up_questions: reply.follow_up_questions || [],
        },
      ])
      setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      }, 100)
    } catch {
      setChatMessages(prev => [
        ...prev,
        { role: 'assistant', text: 'Could not reach the mentor right now. Please try again.', status: 'guiding', next_steps: [] },
      ])
    } finally {
      setChatLoading(false)
    }
  }

  const totalSteps = result?.guided_steps?.length || 0
  const doneSteps = (result?.guided_steps || []).filter(s => completedSteps[s.step_number]).length
  const progressPct = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0

  const latestFollowUps = chatMessages.length > 0
    ? [...chatMessages].reverse().find(m => m.role === 'assistant' && m.follow_up_questions?.length)?.follow_up_questions
    : result?.follow_up_questions

  const ScoreBar = ({ label, score }) => (
    <div className="mb-3">
      <div className="flex justify-between mb-1.5">
        <span className="text-xs font-outfit text-white/50">{label}</span>
        <span className="text-xs font-mono text-white/70">{(score * 100).toFixed(0)}%</span>
      </div>
      <div className="confidence-bar">
        <motion.div
          className="confidence-fill"
          initial={{ width: 0 }}
          animate={{ width: `${score * 100}%` }}
          transition={{ duration: 0.9, ease: 'easeOut', delay: 0.15 }}
        />
      </div>
    </div>
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-8 w-full max-w-full overflow-x-clip"
    >
      {/* Header */}
      <div className="mb-5 sm:mb-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl border border-emerald-500/30 bg-emerald-500/10 flex-shrink-0">
            ◉
          </div>
          <div className="min-w-0">
            <h1 className="font-outfit text-2xl sm:text-3xl text-gradient-cyan" style={{ fontWeight: 800 }}>
              Project Verify &amp; Debug Mentor
            </h1>
            <p className="text-white/50 text-xs sm:text-sm font-inter">
              Upload any EEE/ECE hardware circuit, PCB, or software/app screenshot — get step-by-step troubleshooting to solve it
            </p>
          </div>
        </div>

        {/* Mode Selector Pills */}
        <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1">
          {MODES.map(m => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setSelectedMode(m.id)
                setResult(null)
                setChatMessages([])
                setError(null)
              }}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-outfit font-medium whitespace-nowrap flex-shrink-0 border transition-all flex items-center gap-1.5 ${
                selectedMode === m.id
                  ? 'bg-cyan-500/15 border-cyan-400/60 text-cyan-200 shadow-lg shadow-cyan-500/10'
                  : 'bg-white/[0.03] border-white/10 text-white/55 hover:text-white/85 hover:bg-white/[0.06]'
              }`}
            >
              <span>{m.icon}</span>
              <span>{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start w-full min-w-0 max-w-full">
        {/* Left Column: Input Studio (5 Cols) */}
        <div className="lg:col-span-5 space-y-4 w-full min-w-0 max-w-full">
          {/* Hidden Native Inputs */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={e => setSelectedFile(e.target.files?.[0])}
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={e => setSelectedFile(e.target.files?.[0])}
          />

          {/* Capture Studio Card */}
          <div className="glass rounded-2xl p-3 sm:p-4 border border-white/10 space-y-3 w-full min-w-0 max-w-full overflow-hidden">
            {/* Prominent Mobile Camera & Library Actions */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="btn-nexus py-3 px-3 text-xs sm:text-sm flex items-center justify-center gap-1.5 font-semibold"
              >
                <span className="text-base">📸</span>
                <span>Take Photo</span>
              </button>
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="btn-ghost py-3 px-3 text-xs sm:text-sm flex items-center justify-center gap-1.5 font-semibold border border-white/15 hover:border-cyan-400/50"
              >
                <span className="text-base">🖼️</span>
                <span>Photo Library</span>
              </button>
            </div>

            {/* Aspect-Ratio Locked Image Viewfinder */}
            <div
              {...getRootProps()}
              className={`drop-zone rounded-xl overflow-hidden transition-all relative border border-dashed w-full min-w-0 max-w-full ${
                isDragActive ? 'border-cyan-400 bg-cyan-500/10' : 'border-white/15 bg-black/40'
              }`}
            >
              <input {...getInputProps()} />
              {preview ? (
                <div className="relative group bg-black/90 p-1.5 sm:p-2 flex items-center justify-center w-full min-w-0 max-w-full overflow-hidden rounded-xl min-h-[200px] max-h-[48vh] sm:max-h-[400px]">
                  <div
                    className="relative max-w-full max-h-[48vh] sm:max-h-[400px] flex items-center justify-center overflow-hidden rounded-lg mx-auto"
                    style={{
                      aspectRatio: imageDimensions ? `${imageDimensions.naturalWidth} / ${imageDimensions.naturalHeight}` : 'auto',
                    }}
                  >
                    <img
                      src={preview}
                      alt="Project preview"
                      onLoad={e => setImageDimensions({
                        naturalWidth: e.currentTarget.naturalWidth,
                        naturalHeight: e.currentTarget.naturalHeight,
                      })}
                      className="w-full h-full max-w-full max-h-[48vh] sm:max-h-[400px] object-contain rounded-lg block select-none"
                    />
                    {loading && (
                      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-lg z-30">
                        <motion.div
                          animate={{ top: ['0%', '100%', '0%'] }}
                          transition={{ repeat: Infinity, duration: 2.0, ease: 'linear' }}
                          className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_15px_#10b981]"
                        />
                      </div>
                    )}
                  </div>
                  <div className="absolute top-2.5 right-2.5 z-40">
                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation()
                        galleryInputRef.current?.click()
                      }}
                      className="bg-black/75 hover:bg-black/90 text-white/90 text-[11px] font-outfit px-2.5 py-1 rounded-full border border-white/20 hover:border-cyan-400 shadow-lg flex items-center gap-1 backdrop-blur-md"
                    >
                      <span>↺</span> Change
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-8 sm:py-10 px-4 text-center cursor-pointer">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 text-2xl">
                    {isAuthenticity ? '🛡️' : selectedMode === 'hardware' ? '⚡' : selectedMode === 'software' ? '💻' : '◉'}
                  </div>
                  <p className="text-white/80 font-outfit text-sm sm:text-base font-medium">
                    {isDragActive
                      ? 'Drop your project photo here →'
                      : isAuthenticity
                        ? 'Upload image or screenshot to check'
                        : 'Snap or upload your project photo'}
                  </p>
                  <p className="text-white/40 text-xs mt-1 max-w-xs mx-auto">
                    {isAuthenticity
                      ? 'Checks lighting, visual consistency, and potential edits'
                      : 'Breadboards, PCBs, Arduino/ESP32, circuits, app screenshots, terminal errors & code'}
                  </p>
                </div>
              )}
            </div>

            {file && (
              <div className="flex items-center gap-2 bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2">
                <span className="text-base">{file.type.startsWith('image/') ? '🖼️' : '📄'}</span>
                <span className="text-white/75 text-xs font-outfit flex-1 truncate">{file.name}</span>
                <button
                  type="button"
                  onClick={() => { setFile(null); setPreview(null); setImageDimensions(null); setResult(null); setChatMessages([]) }}
                  className="text-white/40 hover:text-white/80 text-base px-1"
                  aria-label="Remove file"
                >
                  ×
                </button>
              </div>
            )}
          </div>

          {/* Problem Description */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-outfit text-white/50 uppercase tracking-wider block">
                {isAuthenticity
                  ? 'Text or context to check (optional)'
                  : selectedMode === 'build'
                    ? 'Build goal or specific questions (optional)'
                    : 'Describe your problem / symptom'}
              </label>
              {textContent && (
                <button
                  type="button"
                  onClick={() => setTextContent('')}
                  className="text-[11px] text-white/40 hover:text-white/75"
                >
                  Clear
                </button>
              )}
            </div>
            <textarea
              className="nexus-input resize-none text-sm"
              rows={3}
              placeholder={
                isAuthenticity
                  ? 'Paste captions, claims, or context to check...'
                  : selectedMode === 'build'
                    ? 'e.g. "Teach me how to build this solar project from scratch with ESP32 code and wiring..."'
                    : selectedMode === 'hardware'
                      ? 'e.g. "ESP32 ultrasonic sensor shows 0cm, or L298N motor won\'t spin when powered by 9V battery..."'
                      : selectedMode === 'software'
                        ? 'e.g. "Getting CORS error on submit, or my React navbar overflows on mobile..."'
                        : 'e.g. "My Arduino LED won\'t turn on" or "My app crashes when clicking Login..."'
              }
              value={textContent}
              onChange={e => setTextContent(e.target.value)}
            />
            {/* Quick Symptom Chips */}
            <div className="flex flex-wrap gap-1.5">
              {(SYMPTOM_CHIPS[selectedMode] || SYMPTOM_CHIPS.auto).map(chip => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setTextContent(prev => prev ? `${prev} — ${chip}` : chip)}
                  className="text-[11px] text-white/55 hover:text-cyan-200 bg-white/[0.04] hover:bg-cyan-500/15 px-2.5 py-1 rounded-lg border border-white/10 hover:border-cyan-500/30 transition-colors"
                >
                  +{chip}
                </button>
              ))}
            </div>
          </div>

          {/* Primary Action Button */}
          <button
            type="button"
            onClick={handleVerify}
            disabled={(!file && !textContent.trim()) || loading}
            className="btn-nexus w-full py-3.5 sm:py-4 flex items-center justify-center gap-2 font-semibold text-sm sm:text-base disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <div className="flex gap-1"><span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" /></div>
                <span>
                  {isAuthenticity
                    ? 'Analyzing content…'
                    : selectedMode === 'build'
                      ? 'Generating Build-From-Scratch Guide…'
                      : 'Diagnosing your project…'}
                </span>
              </>
            ) : isAuthenticity ? (
              <><span>🛡️</span><span>Run Authenticity Check</span></>
            ) : selectedMode === 'build' ? (
              <><span>📐</span><span>Teach Me How to Build It</span></>
            ) : (
              <><span>◉</span><span>Diagnose &amp; Guide Me</span></>
            )}
          </button>

          {error && (
            <div className="glass rounded-xl p-3.5 border border-red-500/30 bg-red-500/10 text-red-300 text-xs sm:text-sm">
              ⚠ {error}
            </div>
          )}
        </div>

        {/* Right Column: Interactive Diagnostics & Step-by-Step Mentor (7 Cols) */}
        <div
          ref={resultsRef}
          className={`lg:col-span-7 w-full min-w-0 max-w-full ${!result && !loading ? 'hidden lg:block' : 'block'}`}
        >
          {loading && (
            <div className="space-y-3">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="skeleton h-24 rounded-2xl" />
              ))}
            </div>
          )}

          {/* Empty state (Desktop only) */}
          {!result && !loading && (
            <div className="glass rounded-2xl p-10 text-center min-h-[380px] flex flex-col items-center justify-center border border-white/10">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500/15 to-cyan-500/15 border border-white/10 flex items-center justify-center text-3xl mb-4">
                {isAuthenticity ? '🛡️' : '🛠️'}
              </div>
              <p className="text-white/80 font-outfit text-lg font-semibold mb-1.5">
                {isAuthenticity ? 'Upload content to verify' : 'Ready to troubleshoot your project'}
              </p>
              <p className="text-white/40 text-sm max-w-md leading-relaxed">
                {isAuthenticity
                  ? 'Drop an image or text on the left to inspect visual and contextual consistency.'
                  : 'Upload a photo of your EEE/ECE circuit, breadboard, PCB, or software error screen. I will identify the issue and walk you through fixing it step by step.'}
              </p>
              {!isAuthenticity && (
                <div className="grid grid-cols-2 gap-3 mt-6 max-w-md w-full text-left">
                  <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                    <div className="text-amber-300 text-xs font-outfit font-semibold mb-1">⚡ EEE / ECE Hardware</div>
                    <p className="text-white/40 text-[11px] leading-relaxed">Wiring, polarity, common GND, sensors, Arduino/ESP32, L298N, PCB &amp; power issues</p>
                  </div>
                  <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                    <div className="text-cyan-300 text-xs font-outfit font-semibold mb-1">💻 Software / Apps</div>
                    <p className="text-white/40 text-[11px] leading-relaxed">Build failures, runtime crashes, API/CORS bugs, UI overflow &amp; terminal traces</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── AUTHENTICITY MODE RESULTS ── */}
          <AnimatePresence>
            {result && !loading && result.mode === 'authenticity' && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                <div className="glass rounded-2xl p-5 text-center border border-white/10">
                  <p className="text-xs font-outfit text-white/40 uppercase tracking-widest mb-3">AI-Assisted Authenticity Result</p>
                  <div
                    className="rounded-xl p-4"
                    style={{
                      background: verdictStyle(result.verdict).bg,
                      border: `1px solid ${verdictStyle(result.verdict).border}`,
                    }}
                  >
                    <p className="font-outfit text-lg font-bold" style={{ color: verdictStyle(result.verdict).color }}>
                      {result.verdict}
                    </p>
                  </div>
                </div>

                <div className="glass rounded-2xl p-5 border border-white/10">
                  <p className="text-xs font-outfit text-white/40 uppercase tracking-widest mb-4">Consistency Scores</p>
                  <ScoreBar label="Visual Consistency" score={result.consistency_score ?? 0} />
                  <ScoreBar label="Context Consistency" score={result.context_score ?? 0} />
                </div>

                <div className="glass rounded-2xl p-5 border border-white/10">
                  <p className="text-xs font-outfit text-white/40 uppercase tracking-widest mb-4">Analysis Indicators</p>
                  <div className="space-y-3">
                    {result.indicators?.map((ind, i) => {
                      const style = STATUS_STYLE[ind.status] || STATUS_STYLE.warning
                      return (
                        <div key={i} className="flex items-start gap-3 pb-3 border-b border-white/[0.05] last:border-0 last:pb-0">
                          <span className={`tag ${style.tag} flex-shrink-0 mt-0.5`}>{style.icon}</span>
                          <div>
                            <p className="text-white/85 text-sm font-outfit mb-0.5">{ind.label}</p>
                            <p className="text-white/50 text-xs font-inter leading-relaxed">{ind.detail}</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="glass rounded-2xl p-5 border border-white/10">
                  <p className="text-xs font-outfit text-white/40 uppercase tracking-widest mb-2">Summary</p>
                  <p className="text-white/70 text-sm leading-relaxed">{result.summary}</p>
                </div>

                <div className="glass rounded-xl p-4 border border-yellow-500/20 bg-yellow-500/5">
                  <p className="text-yellow-300/80 text-xs leading-relaxed">⚠ {result.disclaimer}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── PROJECT DIAGNOSTIC & GUIDED MENTOR RESULTS ── */}
          <AnimatePresence>
            {result && !loading && result.mode !== 'authenticity' && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                {result.connection_error && (
                  <div className="rounded-xl p-3.5 border border-red-500/35 bg-red-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-outfit font-bold text-red-300 uppercase tracking-wide">
                        Live AI Backend Not Connected
                      </p>
                      <p className="text-[11px] font-mono text-red-200/85 break-anywhere mt-0.5">
                        {result.connection_error}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleVerify}
                      className="btn-ghost px-3 py-1.5 text-xs font-semibold border border-red-400/40 text-red-200 hover:bg-red-500/20 flex-shrink-0"
                    >
                      ↻ Retry Live Scan
                    </button>
                  </div>
                )}

                {/* 1. Overview & Health Score Card */}
                <div className="glass rounded-2xl p-4 sm:p-5 border border-white/10 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 mb-2">
                        <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full border ${
                          result.project_type === 'hardware'
                            ? 'bg-amber-500/15 border-amber-500/35 text-amber-300'
                            : result.project_type === 'hybrid'
                              ? 'bg-purple-500/15 border-purple-500/35 text-purple-300'
                              : 'bg-cyan-500/15 border-cyan-500/35 text-cyan-300'
                        }`}>
                          {result.project_type === 'hardware' ? '⚡ Hardware' : result.project_type === 'hybrid' ? '◈ Hybrid IoT' : '💻 Software'}
                        </span>
                        {result.domain && (
                          <span className="text-[10px] font-outfit px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-white/70">
                            {result.domain}
                          </span>
                        )}
                      </div>
                      <h2 className="font-outfit text-lg sm:text-xl font-bold text-white/95 break-anywhere">
                        {result.project_title || 'Project Diagnostic Report'}
                      </h2>
                    </div>

                    {typeof result.health_score === 'number' && (
                      <div className="text-right flex-shrink-0">
                        <div className="text-[10px] font-outfit text-white/40 uppercase tracking-wider">Health</div>
                        <div className="text-2xl font-mono font-bold text-white">{result.health_score}<span className="text-xs text-white/40">%</span></div>
                      </div>
                    )}
                  </div>

                  {/* Health Score Progress Bar */}
                  {typeof result.health_score === 'number' && (
                    <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${result.health_score}%` }}
                        transition={{ duration: 0.7, ease: 'easeOut' }}
                        className={`h-full bg-gradient-to-r ${healthColor(result.health_score)} rounded-full`}
                      />
                    </div>
                  )}

                  {/* Verdict Banner */}
                  <div
                    className="rounded-xl px-3.5 py-2.5 text-sm font-outfit font-semibold"
                    style={{
                      background: verdictStyle(result.verdict).bg,
                      border: `1px solid ${verdictStyle(result.verdict).border}`,
                      color: verdictStyle(result.verdict).color,
                    }}
                  >
                    {result.verdict}
                  </div>

                  <p className="text-white/70 text-xs sm:text-sm leading-relaxed">{result.summary}</p>

                  {/* Architecture / Working Principle Overview */}
                  {result.architecture_overview && (
                    <div className="rounded-xl p-3 bg-purple-500/[0.08] border border-purple-500/25">
                      <p className="text-[10px] font-outfit uppercase tracking-widest text-purple-300 font-semibold mb-1">
                        How It Works (System Architecture)
                      </p>
                      <p className="text-white/85 text-xs sm:text-sm leading-relaxed">{result.architecture_overview}</p>
                    </div>
                  )}

                  {/* Root Cause / Key Engineering Principle */}
                  {result.root_cause && (
                    <div className="rounded-xl p-3 bg-cyan-500/[0.07] border border-cyan-500/20">
                      <p className="text-[10px] font-outfit uppercase tracking-widest text-cyan-300/90 font-semibold mb-1">
                        {result.mode === 'build' ? 'Key Engineering Principle' : 'Most Likely Root Cause'}
                      </p>
                      <p className="text-white/85 text-xs sm:text-sm leading-relaxed">{result.root_cause}</p>
                    </div>
                  )}

                  {/* Bill of Materials / Prerequisites */}
                  {result.bom_or_prerequisites?.length > 0 && (
                    <div className="rounded-xl p-3 bg-emerald-500/[0.06] border border-emerald-500/20">
                      <p className="text-[10px] font-outfit uppercase tracking-widest text-emerald-300 font-semibold mb-2">
                        {result.project_type === 'software' ? 'Prerequisites & Tech Stack' : 'Components Required (Bill of Materials)'}
                      </p>
                      <ul className="space-y-1.5">
                        {result.bom_or_prerequisites.map((item, i) => (
                          <li key={i} className="text-xs text-white/85 flex items-start gap-2">
                            <span className="text-emerald-400 font-bold">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Detected Components / Tech Stack */}
                  {result.detected_components?.length > 0 && (
                    <div>
                      <p className="text-[10px] font-outfit uppercase tracking-widest text-white/40 mb-1.5">
                        {result.project_type === 'hardware' ? 'Detected Components & Modules' : 'Detected Stack & Elements'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {result.detected_components.map((comp, i) => (
                          <span key={i} className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-white/[0.05] border border-white/10 text-white/75">
                            {comp}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Safety Warning (EEE/ECE Hardware) */}
                {result.safety_warning && (
                  <div className="rounded-xl p-3.5 border border-amber-500/35 bg-amber-500/10 flex items-start gap-2.5">
                    <span className="text-amber-300 text-base flex-shrink-0">⚡</span>
                    <div>
                      <p className="text-xs font-outfit font-bold text-amber-200 uppercase tracking-wide mb-0.5">Safety First</p>
                      <p className="text-xs text-amber-100/85 leading-relaxed">{result.safety_warning}</p>
                    </div>
                  </div>
                )}

                {/* 2. Pinpointed Issues */}
                {result.issues?.length > 0 && (
                  <div className="glass rounded-2xl p-4 sm:p-5 border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-outfit uppercase tracking-widest text-white/50 font-semibold">
                        Issues Detected ({result.issues.length})
                      </h3>
                    </div>
                    <div className="space-y-2.5">
                      {result.issues.map((issue, idx) => {
                        const st = ISSUE_STYLE[issue.severity] || ISSUE_STYLE.warning
                        return (
                          <div
                            key={idx}
                            className="rounded-xl p-3 border"
                            style={{ background: st.bg, borderColor: st.border }}
                          >
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span className="text-sm">{st.icon}</span>
                              <span className="text-sm font-outfit font-semibold text-white/95 flex-1 min-w-[140px]">
                                {issue.title}
                              </span>
                              <span
                                className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border"
                                style={{ color: st.color, borderColor: st.border }}
                              >
                                {st.badge}
                              </span>
                            </div>
                            {issue.location && (
                              <p className="text-[11px] font-mono text-white/55 mb-1">
                                Location: {issue.location}
                              </p>
                            )}
                            <p className="text-xs text-white/75 leading-relaxed">{issue.explanation}</p>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* 3. Interactive Step-by-Step Guided Solution */}
                {result.guided_steps?.length > 0 && (
                  <div className="glass rounded-2xl p-4 sm:p-5 border border-emerald-500/20 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="font-outfit text-sm sm:text-base font-bold text-emerald-300">
                          Step-by-Step Fix Guide
                        </h3>
                        <p className="text-[11px] text-white/45">Tap a step to check it off as you solve it</p>
                      </div>
                      <span className="text-xs font-mono font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 rounded-full">
                        {doneSteps}/{totalSteps} ({progressPct}%)
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        animate={{ width: `${progressPct}%` }}
                        transition={{ duration: 0.3 }}
                        className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-full"
                      />
                    </div>

                    <div className="space-y-3">
                      {result.guided_steps.map(step => {
                        const isDone = !!completedSteps[step.step_number]
                        return (
                          <div
                            key={step.step_number}
                            className={`rounded-xl border p-3.5 transition-all ${
                              isDone
                                ? 'bg-emerald-500/[0.08] border-emerald-500/35'
                                : 'bg-white/[0.025] border-white/10'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <button
                                type="button"
                                onClick={() => toggleStep(step.step_number)}
                                aria-label={`Mark step ${step.step_number} complete`}
                                className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 border transition-all mt-0.5 ${
                                  isDone
                                    ? 'bg-emerald-400 text-black border-emerald-300'
                                    : 'bg-white/5 text-white/70 border-white/20 hover:border-cyan-400'
                                }`}
                              >
                                {isDone ? '✓' : step.step_number}
                              </button>

                              <div className="flex-1 min-w-0 space-y-2">
                                <button
                                  type="button"
                                  onClick={() => toggleStep(step.step_number)}
                                  className={`text-left w-full font-outfit font-semibold text-sm leading-snug ${
                                    isDone ? 'line-through text-emerald-200/70' : 'text-white/95'
                                  }`}
                                >
                                  {step.title}
                                </button>

                                <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                                  {step.instruction}
                                </p>

                                {step.code_or_wiring && (
                                  <div className="relative rounded-lg bg-black/60 border border-white/10 p-2.5 overflow-x-auto">
                                    <button
                                      type="button"
                                      onClick={() => handleCopy(step.code_or_wiring, `step-${step.step_number}`)}
                                      className="absolute top-1.5 right-1.5 text-[10px] font-outfit px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white/80"
                                    >
                                      {copiedId === `step-${step.step_number}` ? 'Copied!' : 'Copy'}
                                    </button>
                                    <pre className="font-mono text-[11px] sm:text-xs text-cyan-200 whitespace-pre-wrap break-anywhere pr-12">
                                      {step.code_or_wiring}
                                    </pre>
                                  </div>
                                )}

                                {step.expected_result && (
                                  <div className="text-[11px] sm:text-xs text-emerald-300/90 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-2.5 py-1.5">
                                    <span className="font-semibold">Expected result:</span> {step.expected_result}
                                  </div>
                                )}

                                {step.warning && (
                                  <div className="text-[11px] sm:text-xs text-amber-200/90 bg-amber-500/10 border border-amber-500/25 rounded-lg px-2.5 py-1.5">
                                    <span className="font-semibold">⚠ Watch out:</span> {step.warning}
                                  </div>
                                )}

                                {step.tip && (
                                  <p className="text-[11px] text-purple-200/80">
                                    <span className="font-semibold">💡 Tip:</span> {step.tip}
                                  </p>
                                )}

                                {!isDone && (
                                  <button
                                    type="button"
                                    onClick={() => handleSendChat(`I'm stuck on Step ${step.step_number}: "${step.title}". Can you guide me more simply?`)}
                                    className="text-[11px] text-cyan-300/80 hover:text-cyan-200 font-outfit inline-flex items-center gap-1 pt-0.5"
                                  >
                                    <span>💬</span> Stuck on this step? Ask mentor
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* 4. Copyable Fix Snippet (Code / Wiring Table / Commands) */}
                {result.fix_snippet && (
                  <div className="glass rounded-2xl p-4 sm:p-5 border border-white/10 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-outfit uppercase tracking-widest text-cyan-300 font-semibold">
                        {result.fix_snippet_label || 'Fix Snippet / Reference'}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleCopy(result.fix_snippet, 'main-fix')}
                        className="text-[11px] font-outfit px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-200"
                      >
                        {copiedId === 'main-fix' ? '✓ Copied' : 'Copy'}
                      </button>
                    </div>
                    <pre className="font-mono text-[11px] sm:text-xs text-emerald-200 bg-black/65 border border-white/10 rounded-xl p-3 overflow-x-auto whitespace-pre-wrap break-anywhere leading-relaxed">
                      {result.fix_snippet}
                    </pre>
                  </div>
                )}

                {/* 5. Verification Checklist */}
                {result.verification_checks?.length > 0 && (
                  <div className="glass rounded-2xl p-4 sm:p-5 border border-white/10 space-y-2.5">
                    <p className="text-xs font-outfit uppercase tracking-widest text-white/50 font-semibold">
                      Final Verification Checklist
                    </p>
                    <div className="space-y-2">
                      {result.verification_checks.map((check, i) => {
                        const checked = !!checkedVerifications[i]
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => toggleVerification(i)}
                            className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-xl border transition-all text-xs sm:text-sm ${
                              checked
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200 line-through'
                                : 'bg-white/[0.02] border-white/10 text-white/80 hover:bg-white/[0.05]'
                            }`}
                          >
                            <span className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center text-[10px] border flex-shrink-0 ${
                              checked ? 'bg-emerald-400 border-emerald-300 text-black font-bold' : 'border-white/30'
                            }`}>
                              {checked ? '✓' : ''}
                            </span>
                            <span className="leading-relaxed">{check}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* 6. Interactive Follow-Up Mentor Chat */}
                <div className="glass rounded-2xl p-4 sm:p-5 border border-purple-500/25 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="font-outfit text-sm sm:text-base font-bold text-purple-200 flex items-center gap-1.5">
                        <span>✦</span> Live Troubleshooting Mentor
                      </h3>
                      <p className="text-[11px] text-white/45">
                        Tell me what happened, paste a new error, or snap an updated photo to re-check
                      </p>
                    </div>
                  </div>

                  {/* Conversation History */}
                  {chatMessages.length > 0 && (
                    <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                      {chatMessages.map((msg, idx) => (
                        <div
                          key={idx}
                          className={`rounded-xl p-3 text-xs sm:text-sm ${
                            msg.role === 'user'
                              ? 'bg-cyan-500/12 border border-cyan-500/25 ml-6 sm:ml-10 text-white/90'
                              : 'bg-white/[0.04] border border-white/10 mr-2 sm:mr-6 text-white/85 space-y-2'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-[10px] font-outfit uppercase tracking-wider text-white/45 font-semibold">
                              {msg.role === 'user' ? 'You' : 'MINDX Mentor'}
                            </span>
                            {msg.role === 'assistant' && msg.status && (
                              <span className={`text-[10px] font-outfit px-2 py-0.5 rounded-full border ${
                                (GUIDE_STATUS_BADGE[msg.status] || GUIDE_STATUS_BADGE.guiding).color
                              }`}>
                                {(GUIDE_STATUS_BADGE[msg.status] || GUIDE_STATUS_BADGE.guiding).text}
                              </span>
                            )}
                          </div>

                          {msg.imagePreview && (
                            <img
                              src={msg.imagePreview}
                              alt="Follow-up attachment"
                              className="max-h-36 rounded-lg border border-white/15 mb-2 object-contain"
                            />
                          )}

                          <p className="leading-relaxed whitespace-pre-line">{msg.text}</p>

                          {msg.next_steps?.length > 0 && (
                            <ul className="space-y-1 pl-4 list-disc text-xs text-white/75">
                              {msg.next_steps.map((ns, i) => (
                                <li key={i} className="leading-relaxed">{ns}</li>
                              ))}
                            </ul>
                          )}

                          {msg.code_or_wiring && (
                            <pre className="font-mono text-[11px] text-cyan-200 bg-black/60 border border-white/10 rounded-lg p-2 overflow-x-auto whitespace-pre-wrap break-anywhere">
                              {msg.code_or_wiring}
                            </pre>
                          )}
                        </div>
                      ))}
                      {chatLoading && (
                        <div className="rounded-xl p-3 bg-white/[0.04] border border-white/10 mr-6 flex items-center gap-2 text-xs text-white/60">
                          <div className="flex gap-1"><span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" /></div>
                          <span>Mentor is checking your update…</span>
                        </div>
                      )}
                      <div ref={chatEndRef} />
                    </div>
                  )}

                  {/* Quick Follow-Up Chips */}
                  {latestFollowUps?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {latestFollowUps.map((q, i) => (
                        <button
                          key={i}
                          type="button"
                          disabled={chatLoading}
                          onClick={() => handleSendChat(q)}
                          className="text-[11px] text-purple-200/85 hover:text-white bg-purple-500/10 hover:bg-purple-500/20 px-2.5 py-1.5 rounded-lg border border-purple-500/25 transition-colors text-left"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Optional Attached Photo Preview */}
                  {chatPreview && (
                    <div className="flex items-center gap-2 p-2 rounded-xl bg-black/40 border border-white/10">
                      <img src={chatPreview} alt="Update preview" className="w-12 h-12 rounded-lg object-cover" />
                      <span className="text-xs text-white/70 flex-1 truncate">{chatFile?.name || 'Updated photo'}</span>
                      <button
                        type="button"
                        onClick={() => { setChatFile(null); setChatPreview(null) }}
                        className="text-white/40 hover:text-white/80 text-base px-1"
                      >
                        ×
                      </button>
                    </div>
                  )}

                  {/* Chat Composer */}
                  <div className="flex items-stretch gap-2">
                    <input
                      ref={chatFileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={e => {
                        const f = e.target.files?.[0]
                        if (!f) return
                        setChatFile(f)
                        setChatPreview(URL.createObjectURL(f))
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => chatFileInputRef.current?.click()}
                      title="Attach updated photo"
                      className="btn-ghost px-3 py-2 text-sm border border-white/15 flex-shrink-0 flex items-center justify-center"
                    >
                      📷
                    </button>
                    <input
                      className="nexus-input text-sm flex-1 min-w-0"
                      placeholder="e.g. 'Got 0V on pin 5V' or 'Still seeing CORS error'"
                      value={chatInput}
                      onChange={e => setChatInput(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          handleSendChat()
                        }
                      }}
                      disabled={chatLoading}
                    />
                    <button
                      type="button"
                      onClick={() => handleSendChat()}
                      disabled={(!chatInput.trim() && !chatFile) || chatLoading}
                      className="btn-nexus px-4 py-2 text-xs sm:text-sm font-semibold flex-shrink-0 disabled:opacity-40"
                    >
                      Send
                    </button>
                  </div>
                </div>

                {/* Disclaimer */}
                <div className="rounded-xl p-3 border border-white/10 bg-white/[0.02]">
                  <p className="text-white/40 text-[11px] leading-relaxed">{result.disclaimer}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  )
}
