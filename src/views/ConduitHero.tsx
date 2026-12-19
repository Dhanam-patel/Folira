import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowUpRight, FileText, Upload, Sparkles, CheckCircle2, Zap, Target, Layers, ShieldCheck, Cpu, FileJson, Briefcase, Award, Plus } from 'lucide-react';

interface ConduitHeroProps {
  onCreate: () => void;
  onUpload: () => void;
  onImport: () => void;
  onLoadDemo: () => void;
  isDemoLoading: boolean;
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
  }),
};

function SwapText({ children }: { children: string }) {
  return (
    <span className="relative inline-block overflow-hidden h-[1.25em] leading-[1.25em]">
      <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-full">
        {children}
      </span>
      <span className="block absolute left-0 top-full transition-transform duration-300 ease-out group-hover:-translate-y-full">
        {children}
      </span>
    </span>
  );
}

export function ConduitHero({ onCreate, onUpload, onImport, onLoadDemo, isDemoLoading }: ConduitHeroProps) {
  const [activeInput, setActiveInput] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep(prev => (prev + 1) % 4);
    }, 3000);
    return () => clearInterval(timer);
  }, []);
  const [appsPerWeek, setAppsPerWeek] = useState(10);
  const [minsPerResume, setMinsPerResume] = useState(45);
  const [searchWeeks, setSearchWeeks] = useState(8);

  const hoursSaved = Math.round((appsPerWeek * minsPerResume * searchWeeks) / 60);
  const tailoredResumes = appsPerWeek * searchWeeks;

  const inputNodes = [
    { icon: FileJson, label: 'Profile JSON', sub: 'PROFILE · 14 FIELDS', status: 'Parsing 14 profile sections' },
    { icon: FileText, label: 'PDF Resume', sub: 'UPLOAD · PARSED', status: 'Extracting experience & skills' },
    { icon: Briefcase, label: 'Job Description', sub: 'TARGET · KEYWORDS', status: 'Tailoring bullets to JD' },
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#F5F4F0] font-sans selection:bg-[#FF5522]/30 selection:text-white">
      {/* Sticky Conduit Navbar */}
      <header className="sticky top-0 z-40 bg-[#0A0A0B]/85 backdrop-blur-md border-b border-[#242429]">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-[#FF5522] text-[#0A0A0B] font-bold text-base flex items-center justify-center">
              F
            </span>
            <span className="text-xl font-bold tracking-tight text-white font-display" style={{ fontFamily: "'Funnel Display', 'Inter', sans-serif" }}>Folira</span>
          </div>
          <nav className="hidden md:flex items-center gap-10 text-sm font-medium text-[#A1A1AA]">
            <a href="#problem" className="hover:text-white transition-colors">Problem</a>
            <a href="#workflow" className="hover:text-white transition-colors">Workflow</a>
            <a href="#capabilities" className="hover:text-white transition-colors">Capabilities</a>
          </nav>
          <div className="flex items-center gap-5">
            <button
              onClick={onLoadDemo}
              disabled={isDemoLoading}
              className="hidden sm:inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#A1A1AA] hover:text-white transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {isDemoLoading ? 'LOADING DEMO...' : 'TRY DEMO'}
            </button>
            <button
              onClick={onCreate}
              className="group inline-flex items-center gap-3 pl-5 pr-2 py-2 bg-[#FF5522] hover:bg-[#FF5522]/85 text-[#0A0A0B] text-sm font-semibold rounded-xl transition-all duration-200 shadow-glow-subtle"
            >
              <SwapText>Build Resume</SwapText>
              <span className="w-8 h-8 rounded-lg bg-[#0A0A0B] text-[#FF5522] flex items-center justify-center">
                <ArrowUpRight size={15} className="transition-transform duration-200 group-hover:rotate-45" />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* 01 // HERO */}
      <section className="relative max-w-[1440px] mx-auto px-6 sm:px-10 pt-24 pb-28 overflow-hidden">
        {/* Decorative Kinetic Orbital Ring (Right side of Hero) */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
          className="pointer-events-none hidden lg:flex items-center justify-center absolute top-16 right-12 w-72 h-72 rounded-full border border-[#242429]/70"
        >
          <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#FF5522] shadow-glow-primary" />
          <div className="w-44 h-44 rounded-full border border-dashed border-[#242429]/60" />
        </motion.div>

        {/* Decorative Corner Crosshairs */}
        <span className="pointer-events-none hidden sm:block absolute top-8 left-10 text-xs font-mono text-[#36363D]">+</span>
        <span className="pointer-events-none hidden sm:block absolute top-8 right-10 text-xs font-mono text-[#36363D]">+</span>

        {/* Ambient Hero Orange Gradient Glow */}
        <motion.div
          animate={{ opacity: [0.35, 0.6, 0.35], scale: [0.95, 1.05, 0.95] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-10 left-1/4 w-[500px] h-[300px] bg-[#FF5522]/15 blur-[130px] rounded-full"
        />

        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0} className="relative z-10 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141416] border border-[#242429] mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-[#FF5522] animate-pulse" />
          <span className="text-[11px] font-mono uppercase tracking-widest text-[#A1A1AA]">// 01 &nbsp; AI RESUME INTELLIGENCE</span>
        </motion.div>

        <motion.h1
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={1}
          className="relative z-10 text-6xl sm:text-8xl lg:text-[100px] font-semibold tracking-[-0.035em] leading-[1.02] max-w-6xl"
        >
          Build the resume <br />
          <span className="bg-gradient-to-r from-[#FF5522] via-[#FF7A45] to-[#FF5522] bg-clip-text text-transparent">
            that lands the interview.
          </span>
        </motion.h1>

        <motion.p
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={2}
          className="mt-7 text-lg sm:text-xl text-[#A1A1AA] max-w-3xl leading-relaxed"
        >
          Folira parses your experience, tailors every bullet to the job description, and exports a pixel-accurate LaTeX-style PDF — measured in callbacks, not formatting hours.
        </motion.p>

        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={3} className="mt-9 flex flex-wrap items-center gap-3">
          <button
            onClick={onCreate}
            className="group inline-flex items-center gap-3 pl-5 pr-2 py-2 bg-[#FF5522] hover:bg-[#FF5522]/85 text-[#0A0A0B] text-sm font-semibold rounded-xl transition-all duration-200 shadow-glow-primary"
          >
            <SwapText>Start from Scratch</SwapText>
            <span className="w-7 h-7 rounded-lg bg-[#0A0A0B] text-[#FF5522] flex items-center justify-center">
              <ArrowUpRight size={15} className="transition-transform duration-200 group-hover:rotate-45" />
            </span>
          </button>
          <button
            onClick={onImport}
            className="group inline-flex items-center gap-3 pl-5 pr-2 py-2 bg-[#141416] hover:bg-[#141416]/75 text-[#F5F4F0] text-sm font-medium border border-[#242429] hover:border-[#36363D] rounded-xl transition-all duration-200"
          >
            <SwapText>Import Existing Resume</SwapText>
            <span className="w-7 h-7 rounded-lg bg-[#1E1E22] text-[#A1A1AA] group-hover:text-white flex items-center justify-center">
              <ArrowUpRight size={15} className="transition-transform duration-200 group-hover:rotate-45" />
            </span>
          </button>
          <button
            onClick={onUpload}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-transparent hover:bg-[#141416] text-[#A1A1AA] hover:text-white text-sm font-medium border border-[#242429] rounded-xl transition-all"
          >
            <Upload size={15} />
            Load .JSON
          </button>
        </motion.div>

        {/* Conduit Dot-Matrix Workflow Diagram Card */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="mt-16 rounded-2xl bg-[#0C0C0E] border border-[#242429] overflow-hidden shadow-bento relative"
          style={{
            backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.07) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        >
          {/* Ambient Orange Radial Glow */}
          <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[240px] bg-[#FF5522]/15 blur-[90px] rounded-full" />

          <div className="p-8 sm:p-14 relative grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-24 items-center">
            {/* Animated SVG curved connector paths (desktop) */}
            <svg
              className="hidden md:block absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 900 280"
              preserveAspectRatio="none"
            >
              {/* Left 3 -> Center */}
              <path d="M 260 56 C 305 56, 305 140, 350 140" fill="none" stroke="#242429" strokeWidth="1.5" />
              <path d="M 260 140 L 350 140" fill="none" stroke="#242429" strokeWidth="1.5" />
              <path d="M 260 224 C 305 224, 305 140, 350 140" fill="none" stroke="#242429" strokeWidth="1.5" />

              {/* Center -> Right 3 */}
              <path d="M 550 140 C 595 140, 595 56, 640 56" fill="none" stroke="#242429" strokeWidth="1.5" />
              <path d="M 550 140 L 640 140" fill="none" stroke="#242429" strokeWidth="1.5" />
              <path d="M 550 140 C 595 140, 595 224, 640 224" fill="none" stroke="#242429" strokeWidth="1.5" />

              {/* Active dashed orange connectors */}
              <motion.path
                d="M 260 56 C 305 56, 305 140, 350 140"
                fill="none"
                stroke="#FF5522"
                strokeWidth="1.75"
                strokeDasharray="6 8"
                animate={{ strokeDashoffset: [28, 0] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
              />
              <motion.path
                d="M 550 140 L 640 140"
                fill="none"
                stroke="#FF5522"
                strokeWidth="1.75"
                strokeDasharray="6 8"
                animate={{ strokeDashoffset: [28, 0] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
              />
            </svg>

            {/* Left Column: 3 Interactive Input Nodes */}
            <div className="relative z-10 space-y-4">
              {inputNodes.map((node, idx) => {
                const isActive = activeInput === idx;
                return (
                  <motion.button
                    type="button"
                    key={node.label}
                    onClick={() => setActiveInput(idx)}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    className={`w-full text-left p-4 rounded-xl bg-[#111114]/95 border flex items-center gap-3.5 transition-colors ${isActive ? 'border-[#FF5522] shadow-glow-subtle' : 'border-[#242429] hover:border-[#36363D]'
                      }`}
                  >
                    <div className="w-9 h-9 rounded-lg bg-[#1A1A1F] border border-[#242429] flex items-center justify-center flex-shrink-0">
                      <node.icon size={15} className={isActive ? 'text-[#FF5522]' : 'text-[#A1A1AA]'} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{node.label}</p>
                      <p className="text-[10px] font-mono uppercase text-[#71717A] truncate">{node.sub}</p>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Center Column: Folira Agent Node */}
            <motion.div
              whileHover={{ y: -2 }}
              className="relative z-10 p-6 rounded-xl bg-[#111114]/95 border border-[#242429] shadow-bento"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#FF5522] text-[#0A0A0B] flex items-center justify-center">
                    <Cpu size={15} />
                  </div>
                  <span className="text-sm font-semibold text-white">Folira Agent</span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> RUNNING
                </span>
              </div>

              <p className="text-xs font-mono text-[#A1A1AA] mb-3">
                <span className="text-[#FF5522]">→</span> {inputNodes[activeInput].status}
              </p>

              <div className="w-full h-[2px] bg-[#242429] rounded-full overflow-hidden mb-4">
                <motion.div
                  className="h-full bg-[#FF5522]"
                  animate={{ width: ['20%', '85%', '45%'] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {['PARSE', 'TAILOR', 'SCORE', 'EXPORT'].map(tag => (
                  <span key={tag} className="px-2 py-0.5 rounded bg-[#18181C] border border-[#242429] text-[9px] font-mono text-[#71717A]">
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>

            {/* Right Column: 3 Output Nodes */}
            <div className="relative z-10 space-y-4">
              {[
                { icon: FileText, label: 'LaTeX PDF', sub: 'LATIN MODERN · 1 PAGE', active: false },
                { icon: Award, label: 'ATS Score', sub: 'MATCH · 94% READY', active: true },
                { icon: Layers, label: 'Word Export', sub: 'FORMAT · .DOC', active: false },
              ].map(node => (
                <div
                  key={node.label}
                  className={`w-full p-4 rounded-xl bg-[#111114]/95 border flex items-center gap-3.5 ${node.active ? 'border-[#FF5522] shadow-glow-subtle' : 'border-[#242429]'
                    }`}
                >
                  <div className="w-9 h-9 rounded-lg bg-[#1A1A1F] border border-[#242429] flex items-center justify-center flex-shrink-0">
                    <node.icon size={15} className={node.active ? 'text-[#FF5522]' : 'text-[#A1A1AA]'} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">{node.label}</p>
                    <p className="text-[10px] font-mono uppercase text-[#71717A] truncate">{node.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        {/* Bottom Status Bar */}
        <div className="px-6 py-3 border-t border-[#242429] bg-[#0A0A0B]/80 flex flex-wrap items-center justify-between gap-4 text-[10px] font-mono text-[#71717A]">
          <span className="inline-flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            14:02:20 resume.exported format=latex-pdf
          </span>
          <div className="flex items-center gap-6">
            <span>RESUMES BUILT <strong className="text-white">12,972</strong></span>
            <span>AVG. TIME <strong className="text-white">38S</strong></span>
            <span>ATS MATCH <strong className="text-white">94%</strong></span>
          </div>
        </div>
      </motion.div>
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 mt-12 overflow-hidden border-y border-[#242429] py-3">
          <motion.div
            className="flex whitespace-nowrap gap-10 text-[11px] font-mono uppercase tracking-widest text-[#71717A]"
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
          >
            {[
              'LATIN MODERN ROMAN',
              'ATS OPTIMIZED',
              'AI BULLET TAILORING',
              'SINGLE-PAGE GUARD',
              'WORD (.DOC) EXPORT',
              'STARRED PROJECTS',
              'LATIN MODERN ROMAN',
              'ATS OPTIMIZED',
              'AI BULLET TAILORING',
              'SINGLE-PAGE GUARD',
              'WORD (.DOC) EXPORT',
              'STARRED PROJECTS',
            ].map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-3">
                <span className="w-1 h-1 rounded-full bg-[#FF5522]" />
                {item}
              </span>
            ))}
          </motion.div>
        </div>
    </section>

      {/* 02 // WARM OFF-WHITE CONTRAST SECTION */}
  <section id="problem" className="bg-[#F5F4F0] text-[#111113] py-36">
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
      <div className="lg:col-span-6">
        <p className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-[#52525B] mb-5">
          <span className="w-1.5 h-1.5 bg-[#FF5522]" /> [02] THE PROBLEM
        </p>
        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.03em] leading-[1.06]">
          Your career history is trapped in static docs.
        </h2>
        <p className="mt-6 text-base text-[#52525B] leading-relaxed max-w-xl">
          Every application forces you to copy-paste bullets between old Word files, fight broken margins, and guess which keywords the ATS wants — until you add it up.
        </p>
        <ul className="mt-8 divide-y divide-[#E2E1DC] border-y border-[#E2E1DC] text-sm font-medium text-[#18181B]">
          <li className="py-4 flex items-center gap-3">
            <span className="w-1.5 h-1.5 bg-[#FF5522] flex-shrink-0" />
            No more fighting broken LaTeX or Word templates
          </li>
          <li className="py-4 flex items-center gap-3">
            <span className="w-1.5 h-1.5 bg-[#FF5522] flex-shrink-0" />
            Toggle projects, summary, and sections in one click
          </li>
          <li className="py-4 flex items-center gap-3">
            <span className="w-1.5 h-1.5 bg-[#FF5522] flex-shrink-0" />
            Live single-page overflow detection before you export
          </li>
        </ul>
      </div>

      <div className="lg:col-span-6">
        <div className="rounded-2xl bg-[#0E0E10] text-[#F5F4F0] p-8 sm:p-10 border border-[#242429] shadow-bento">
          <p className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-[#71717A] mb-7">
            <span className="w-1.5 h-1.5 bg-[#FF5522]" /> COST OF MANUAL TAILORING
          </p>

          <div className="space-y-6">
            {[
              { label: 'Applications per week', display: `${appsPerWeek}`, value: appsPerWeek, min: 1, max: 30, step: 1, onChange: setAppsPerWeek },
              { label: 'Minutes spent per resume', display: `${minsPerResume} min`, value: minsPerResume, min: 10, max: 90, step: 5, onChange: setMinsPerResume },
              { label: 'Weeks of job search', display: `${searchWeeks} wks`, value: searchWeeks, min: 1, max: 24, step: 1, onChange: setSearchWeeks },
            ].map(slider => {
              const pct = ((slider.value - slider.min) / (slider.max - slider.min)) * 100;
              return (
                <div key={slider.label}>
                  <div className="flex justify-between text-xs mb-3">
                    <span className="text-[#F5F4F0] font-medium">{slider.label}</span>
                    <span className="font-mono text-[#A1A1AA]">{slider.display}</span>
                  </div>
                  <div className="relative h-4 flex items-center">
                    <div className="w-full h-[2px] bg-[#242429] rounded-full overflow-hidden">
                      <div className="h-full bg-[#FF5522]" style={{ width: `${pct}%` }} />
                    </div>
                    <div
                      className="pointer-events-none absolute w-3.5 h-3.5 rounded-[4px] bg-[#FF5522] border-2 border-[#0E0E10] ring-1 ring-[#FF5522] -translate-x-1/2"
                      style={{ left: `${pct}%` }}
                    />
                    <input
                      type="range"
                      min={slider.min}
                      max={slider.max}
                      step={slider.step}
                      value={slider.value}
                      onChange={e => slider.onChange(Number(e.target.value))}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 pt-6 border-t border-[#242429] grid grid-cols-2 gap-6">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#71717A]">HOURS SAVED</p>
              <p className="text-3xl sm:text-4xl font-semibold text-white mt-1 font-display">{hoursSaved}</p>
            </div>
            <div>
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#71717A]">TAILORED RESUMES</p>
              <p className="text-3xl sm:text-4xl font-semibold text-[#FF5522] mt-1 font-display">{tailoredResumes}</p>
            </div>
          </div>

          <p className="mt-4 text-xs text-[#71717A]">
            That&apos;s about <strong className="text-[#F5F4F0] font-medium">{(hoursSaved / 8).toFixed(1)} full days</strong> freed up for interview prep.
          </p>

          <button
            onClick={onCreate}
            className="mt-7 w-full group inline-flex items-center justify-between pl-5 pr-2 py-2.5 bg-[#FF5522] hover:bg-[#FF5522]/85 text-[#0A0A0B] text-sm font-semibold rounded-xl transition-all duration-200"
          >
            <SwapText>Start tailoring your resume</SwapText>
            <span className="w-8 h-8 rounded-lg bg-[#0A0A0B] text-[#FF5522] flex items-center justify-center">
              <ArrowUpRight size={15} strokeWidth={2.5} className="transition-transform duration-200 group-hover:rotate-45" />
            </span>
          </button>
        </div>
      </div>
    </div>
  </section>

  {/* 03 // 4-STEP WORKFLOW */ }
  <section id="workflow" className="max-w-[1440px] mx-auto px-6 sm:px-10 py-36 border-b border-[#242429]">
    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
      <div>
        <p className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-[#A1A1AA] mb-5">
          <span className="w-1.5 h-1.5 bg-[#FF5522]" /> [03] WORKFLOW
        </p>
        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.03em] leading-[1.06] max-w-2xl">
          From raw experience to tailored PDF in minutes.
        </h2>
      </div>
      <p className="text-sm sm:text-base text-[#A1A1AA] max-w-sm leading-relaxed">
        A fixed process with live preview, so you always know how your resume looks before you export.
      </p>
    </div>

    <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {[
        { step: '01', time: 'STEP 1 · 30S', title: 'Import', desc: 'Upload an existing PDF resume, load a JSON package, or start fresh with your career history.' },
        { step: '02', time: 'STEP 2 · 1 MIN', title: 'Curate', desc: 'Star your best projects and toggle sections on or off per role with instant single-page checks.' },
        { step: '03', time: 'STEP 3 · 1 MIN', title: 'Tailor', desc: 'Paste any job description to get AI-rewritten bullets and a real-time ATS keyword score.' },
        { step: '04', time: 'STEP 4 · INSTANT', title: 'Export', desc: 'Download a crisp Latin Modern Roman PDF or Word (.doc) file — ready to send.' },
      ].map((item, i) => {
        const isActive = activeStep === i;
        return (
          <motion.div
            key={item.step}
            onClick={() => setActiveStep(i)}
            animate={{
              opacity: isActive ? 1 : 0.4,
              y: isActive ? -6 : 0,
              scale: isActive ? 1.02 : 1,
            }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="relative pt-5 border-t border-[#242429] cursor-pointer"
          >
            {isActive && (
              <motion.div
                key={`bar-${activeStep}`}
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 3, ease: 'linear' }}
                className="absolute top-[-1px] left-0 h-[2px] bg-[#FF5522]"
              />
            )}
            <div className="flex items-center justify-between text-[11px] font-mono mb-6">
              <span className="text-[#FF5522]">{item.step}</span>
              <span className="text-[#71717A] uppercase">{item.time}</span>
            </div>
            <h3 className="text-xl font-semibold text-white">{item.title}</h3>
            <p className="text-sm text-[#A1A1AA] mt-3 leading-relaxed">{item.desc}</p>
          </motion.div>
        );
      })}
    </div>
  </section>

  {/* 04 // CAPABILITIES */ }
  <section id="capabilities" className="max-w-[1440px] mx-auto px-6 sm:px-10 py-36">
    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
      <div>
        <p className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-[#A1A1AA] mb-5">
          <span className="w-1.5 h-1.5 bg-[#FF5522]" /> [04] CAPABILITIES
        </p>
        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.03em] leading-[1.06] max-w-2xl">
          Six ways Folira sharpens your application.
        </h2>
      </div>
      <div className="max-w-sm">
        <p className="text-sm sm:text-base text-[#A1A1AA] leading-relaxed mb-5">
          Start with one tailored resume, then scale across every role you apply to.
        </p>
        <button
          onClick={onLoadDemo}
          disabled={isDemoLoading}
          className="group inline-flex items-center gap-3 pl-5 pr-2 py-2 bg-[#141416] hover:bg-[#141416]/75 text-[#F5F4F0] text-sm font-medium border border-[#242429] hover:border-[#36363D] rounded-xl transition-all duration-200"
        >
          <SwapText>{isDemoLoading ? 'Loading Demo...' : 'Explore demo'}</SwapText>
          <span className="w-7 h-7 rounded-lg bg-[#1E1E22] text-[#A1A1AA] group-hover:text-white flex items-center justify-center">
            <ArrowUpRight size={15} strokeWidth={2.5} className="transition-transform duration-200 group-hover:rotate-45" />
          </span>
        </button>
      </div>
    </div>

    <div className="divide-y divide-[#242429] border-y border-[#242429]">
      {[
        { num: '01', icon: Sparkles, title: 'AI Bullet Tailoring', desc: 'Rewrites experience and project bullets to mirror the target job description with measurable impact.', tags: 'JD PARSING · BULLET REWRITES · IMPACT METRICS', meta: 'AI ENGINE' },
        { num: '02', icon: Target, title: 'ATS Score Breakdown', desc: 'Instant keyword, impact, and formatting analysis before you hit apply.', tags: 'KEYWORD MATCH · SECTION AUDIT · LIVE SCORE', meta: 'REAL-TIME' },
        { num: '03', icon: Layers, title: 'Multi-Version Dashboard', desc: 'Save tailored resume versions for different roles without duplicating your profile.', tags: 'VERSIONING · ROLE-SPECIFIC · 1-CLICK CLONE', meta: 'UNLIMITED' },
        { num: '04', icon: CheckCircle2, title: 'Starred Project Filtering', desc: 'Feature only the most relevant projects in your final resume with one click.', tags: 'STAR TOGGLE · SECTION ORDER · CLEAN LAYOUT', meta: '1-CLICK' },
        { num: '05', icon: Zap, title: 'Single-Page Overflow Guard', desc: 'Live page-break indicator shows exactly when content spills onto page 2.', tags: '1056PX GUARD · VISUAL BREAK · AUTO-CHECK', meta: 'LIVE GUARD' },
        { num: '06', icon: ShieldCheck, title: 'Local-First Privacy', desc: 'Your profile, resumes, and API keys stay in your browser — zero server lock-in.', tags: 'LOCAL STORAGE · BYO API KEY · JSON EXPORT', meta: 'PRIVATE' },
      ].map((cap, i) => (
        <motion.div
          key={cap.num}
          initial={{ opacity: 0, x: -12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.35, delay: i * 0.05 }}
          className="group py-8 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 hover:bg-[#141416]/40 px-3 transition-colors"
        >
          <div className="lg:col-span-4 flex items-center gap-5">
            <span className="text-xs font-mono text-[#FF5522] w-6">{cap.num}</span>
            <div className="w-11 h-11 rounded-xl bg-[#141416] border border-[#242429] group-hover:border-[#FF5522]/50 flex items-center justify-center flex-shrink-0 transition-colors">
              <cap.icon size={18} className="text-[#A1A1AA] group-hover:text-[#FF5522] transition-colors" />
            </div>
            <span className="text-lg sm:text-xl font-medium text-white">{cap.title}</span>
          </div>

          <div className="lg:col-span-6">
            <p className="text-sm sm:text-base text-[#A1A1AA] leading-relaxed">{cap.desc}</p>
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#71717A] mt-2">{cap.tags}</p>
          </div>

          <div className="lg:col-span-2 lg:text-right">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#A1A1AA]">{cap.meta}</span>
          </div>
        </motion.div>
      ))}
    </div>
  </section>

  {/* 05 // FAQ */}
  <section id="faq" className="max-w-[1440px] mx-auto px-6 sm:px-10 py-36 border-t border-[#242429]">
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-14">
      <div className="lg:col-span-5">
        <p className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-[#A1A1AA] mb-5">
          <span className="w-1.5 h-1.5 bg-[#FF5522]" /> [05] FAQ
        </p>
        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.03em] leading-[1.06]">
          Questions, <br />answered.
        </h2>
        <p className="mt-5 text-sm sm:text-base text-[#A1A1AA] max-w-sm leading-relaxed">
          Everything you need to know about tailoring, exporting, and keeping your career data private.
        </p>
        <button
          onClick={onCreate}
          className="mt-8 group inline-flex items-center gap-3 pl-5 pr-2 py-2 bg-[#141416] hover:bg-[#141416]/75 text-[#F5F4F0] text-sm font-medium border border-[#242429] hover:border-[#36363D] rounded-xl transition-all duration-200"
        >
          <SwapText>Start building</SwapText>
          <span className="w-7 h-7 rounded-lg bg-[#1E1E22] text-[#A1A1AA] group-hover:text-white flex items-center justify-center">
            <ArrowUpRight size={15} strokeWidth={2.5} className="transition-transform duration-200 group-hover:rotate-45" />
          </span>
        </button>
      </div>

      <div className="lg:col-span-7 divide-y divide-[#242429] border-y border-[#242429]">
        {[
          { q: 'How quickly can I tailor a resume?', a: 'Under 2 minutes. Paste any job description and Folira rewrites your bullets, scores your ATS match, and updates your LaTeX-style preview.' },
          { q: 'Do I need to know LaTeX to use Folira?', a: 'No. Folira renders your resume in Latin Modern Roman with exact academic margins, small-caps headings, and clean bullet alignment automatically.' },
          { q: 'Is my personal data safe?', a: 'Yes. Folira is local-first — your profile, resumes, and API keys stay in your browser with zero server lock-in.' },
          { q: 'Which AI models does Folira support?', a: 'You can bring your own Gemini or Hugging Face API key in Settings to power bullet tailoring and ATS analysis.' },
          { q: 'Can I export to both PDF and Word?', a: 'Yes. Export a crisp single-page PDF or download a Microsoft Word (.doc) file directly from the Resume Preview.' },
          { q: 'How does the single-page overflow guard work?', a: 'Folira monitors your resume height live and shows an exact page-break indicator if your content spills onto page 2.' },
        ].map((faq, idx) => {
          const isOpen = openFaq === idx;
          return (
            <div key={faq.q} className="py-5">
              <button
                type="button"
                onClick={() => setOpenFaq(isOpen ? null : idx)}
                className="w-full flex items-center justify-between gap-4 text-left group"
              >
                <span className="text-base sm:text-lg font-medium text-white group-hover:text-[#FF5522] transition-colors">
                  {faq.q}
                </span>
                <span className="w-7 h-7 rounded-md border border-[#242429] bg-[#141416] flex items-center justify-center flex-shrink-0 text-[#A1A1AA] group-hover:border-[#FF5522]/50 transition-colors">
                  <Plus size={14} className={`transition-transform duration-200 ${isOpen ? 'rotate-45 text-[#FF5522]' : ''}`} />
                </span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="mt-3 text-sm text-[#A1A1AA] leading-relaxed pr-10">
                      {faq.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  </section>

  {/* FOOTER */ }
  <footer className="border-t border-[#242429] pt-20 pb-10">
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
      <div className="lg:col-span-5">
        <h3 className="text-4xl sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.05]">
          Ready to ship <br />your next role?
        </h3>
        <p className="text-sm sm:text-base text-[#A1A1AA] mt-4 max-w-sm leading-relaxed">
          Build, tailor, and export a LaTeX-style resume in under 5 minutes — free, local-first.
        </p>
        <button
          onClick={onCreate}
          className="mt-7 group inline-flex items-center gap-3 pl-5 pr-2 py-2 bg-[#FF5522] hover:bg-[#FF5522]/85 text-[#0A0A0B] text-sm font-semibold rounded-xl transition-all duration-200 shadow-glow-primary"
        >
          <SwapText>Open Folira</SwapText>
          <span className="w-8 h-8 rounded-lg bg-[#0A0A0B] text-[#FF5522] flex items-center justify-center">
            <ArrowUpRight size={15} strokeWidth={2.5} className="transition-transform duration-200 group-hover:rotate-45" />
          </span>
        </button>
      </div>

      <div className="lg:col-span-7 grid grid-cols-3 gap-8 text-xs">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-widest text-[#71717A] mb-4">SITEMAP</p>
          <ul className="space-y-2.5 text-[#A1A1AA]">
            <li><a href="#" className="text-white font-medium">Home</a></li>
            <li><a href="#problem" className="hover:text-white transition-colors">Problem</a></li>
            <li><a href="#workflow" className="hover:text-white transition-colors">Workflow</a></li>
            <li><a href="#capabilities" className="hover:text-white transition-colors">Capabilities</a></li>
          </ul>
        </div>
        <div>
          <p className="text-[10px] font-mono uppercase tracking-widest text-[#71717A] mb-4">PRODUCT</p>
          <ul className="space-y-2.5 text-[#A1A1AA]">
            <li><button onClick={onCreate} className="hover:text-white transition-colors">Build Resume</button></li>
            <li><button onClick={onImport} className="hover:text-white transition-colors">Import PDF</button></li>
            <li><button onClick={onLoadDemo} className="hover:text-white transition-colors">Try Demo</button></li>
          </ul>
        </div>
        <div>
          <p className="text-[10px] font-mono uppercase tracking-widest text-[#71717A] mb-4">FORMAT</p>
          <ul className="space-y-2.5 text-[#A1A1AA]">
            <li><span>Latin Modern PDF</span></li>
            <li><span>Word (.doc)</span></li>
            <li><span>JSON Package</span></li>
          </ul>
        </div>
      </div>
    </div>

    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 mt-16 overflow-hidden text-center">
      <div className="text-[30vw] sm:text-[252px] lg:text-[336px] font-bold tracking-[-0.05em] leading-none bg-gradient-to-b from-[#E4E4E7] via-[#71717A] to-[#0A0A0B] bg-clip-text text-transparent select-none font-display" style={{ fontFamily: "'Funnel Display', 'Inter', sans-serif" }}>
        Folira
      </div>
    </div>

    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 mt-10 pt-6 border-t border-[#242429] flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] font-mono uppercase tracking-wider text-[#71717A]">
      <span>© 2026 FOLIRA. ALL RIGHTS RESERVED.</span>
      <span>AI RESUME INTELLIGENCE FOR CANDIDATES WHO VALUE PRECISION</span>
    </div>
  </footer>
    </div >
  );
}
