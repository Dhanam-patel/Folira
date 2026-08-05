import { useState } from 'react';
import { Zap, ChevronRight, AlertCircle, CheckCircle, Loader2, FileText, Download, Save } from 'lucide-react';
import { useAI } from '../context/AIContext';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useWorkspace } from '../context/WorkspaceContext';

import { AIAnalysisResult } from '../types/resume';
import { Textarea, Button, Badge, Input } from '../components/ui';

const AGENT_META = [
  { name: 'Job Description Analyzer', description: 'Extracts required skills, keywords, and role signals.' },
  { name: 'Profile Matcher',           description: 'Compares your profile against job requirements.' },
  { name: 'Resume Strategist',         description: 'Determines the optimal content and ordering strategy.' },
  { name: 'Keyword Optimizer',         description: 'Analyzes ATS keyword coverage and gaps.' },
  { name: 'ATS Reviewer',             description: 'Scores your resume against ATS standards.' },
  { name: 'Recruiter Reviewer',        description: 'Evaluates first impressions and appeal to recruiters.' },
  { name: 'Final Quality Auditor',     description: 'Synthesizes all agent results into a final verdict.' },
];

export function Workspace() {
  const { config } = useAI();
  const navigate = useNavigate();

  const {
    jobDescription, setJobDescription,
    isRunning, analysis, error,
    tailoredContent, isGenerating,
    resumeName, setResumeName,
    showSaveModal, setShowSaveModal,
    handleRun, handleGenerateTailoredResume, handleSaveResume,
    getAgentStatus,
  } = useWorkspace();

  const hasKey = !!(config.geminiKey || config.huggingfaceKey);
  const hasModel = !!(config.geminiModel || config.huggingfaceModel);

  return (
    <div className="flex-1 flex overflow-hidden bg-surface">
      {/* Left panel — Job Description */}
      <div className="w-80 border-r border-outline bg-surface-high flex flex-col flex-shrink-0">
        <div className="p-5 border-b border-outline">
          <h3 className="text-sm font-bold text-text-primary mb-0.5">Job Description</h3>
          <p className="text-xs text-text-secondary/50">Paste the full job description to analyze.</p>
        </div>
        <div className="flex-1 p-4 flex flex-col gap-3">
          <Textarea
            value={jobDescription}
            onChange={e => setJobDescription(e.target.value)}
            placeholder="Paste the complete job description…&#10;&#10;Include: job title, responsibilities, required skills, preferred qualifications."
            className="flex-1 resize-none text-xs leading-relaxed"
            rows={18}
          />
          {(!hasKey || !hasModel) && (
            <div className="flex items-start gap-2.5 p-3.5 bg-amber-50 border border-amber-200 rounded-bento">
              <AlertCircle size={14} className="text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-amber-800 font-semibold">
                  {!hasKey ? 'API key required' : 'Model name required'}
                </p>
                <p className="text-xs text-amber-600 mt-0.5">
                  {!hasKey ? 'Add your Gemini or HuggingFace API key' : 'Enter a model name (e.g., gemini-1.5-flash)'}
                </p>
                <button onClick={() => navigate('/app/settings')} className="text-xs text-amber-700 underline font-medium mt-1">Configure in Settings →</button>
              </div>
            </div>
          )}
          <Button onClick={handleRun} disabled={isRunning || !jobDescription.trim()} loading={isRunning} className="w-full justify-center py-3">
            {!isRunning && <Zap size={14} />}
            {isRunning ? 'Analyzing…' : 'Run AI Analysis'}
          </Button>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-6 space-y-6">
          {/* Agent Pipeline */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <h3 className="text-sm font-bold text-text-primary">AI Agent Pipeline</h3>
              {isRunning && (
                <span className="inline-flex items-center gap-1.5 text-xs text-primary font-semibold">
                  <span className="w-1.5 h-1.5 rounded-sm bg-surface-highest0 animate-pulse" />
                  Running
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 gap-2">
              {AGENT_META.map((agent, idx) => {
                const status = getAgentStatus(agent.name);
                return (
                  <div key={agent.name} className={`flex items-center gap-3 p-3.5 rounded-bento border transition-all ${
                    status === 'running'  ? 'border-primary/50 bg-primary/10 shadow-glow-subtle' :
                    status === 'complete' ? 'border-emerald-500/30 bg-emerald-500/10' :
                    status === 'error'    ? 'border-red-500/30 bg-red-500/10' :
                    'border-outline bg-surface-high'
                  }`}>
                    <div className="w-7 h-7 flex items-center justify-center flex-shrink-0">
                      {status === 'running'  && <Loader2 size={16} className="text-primary animate-spin" />}
                      {status === 'complete' && <CheckCircle size={16} className="text-emerald-500" />}
                      {status === 'error'    && <AlertCircle size={16} className="text-red-500" />}
                      {status === 'idle'     && (
                        <span className="w-6 h-6 rounded-sm border-2 border-outline flex items-center justify-center text-[10px] font-bold text-text-secondary/50">{idx + 1}</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs font-semibold ${
                        status === 'running' ? 'text-primary' :
                        status === 'complete' ? 'text-emerald-400' :
                        status === 'error' ? 'text-red-400' :
                        'text-text-primary'
                      }`}>Agent {idx + 1}: {agent.name}</p>
                      <p className="text-xs text-text-secondary/50 truncate">{agent.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action buttons after analysis */}
          {analysis && (
            <div className="flex items-center gap-3">
              <Button
                onClick={handleGenerateTailoredResume}
                disabled={isGenerating}
                loading={isGenerating}
                variant="secondary"
              >
                {!isGenerating && <FileText size={14} />}
                {isGenerating ? 'Generating…' : 'Generate Tailored Resume'}
              </Button>
              <Button onClick={() => setShowSaveModal(true)} variant="secondary">
                <Save size={14} />
                Save This Resume
              </Button>
              <Button onClick={() => navigate('/app/preview')} className="ml-auto">
                <Download size={14} />
                View Resume
              </Button>
            </div>
          )}

          {/* Tailored resume preview */}
          {tailoredContent && (
            <div className="bg-surface-high border border-primary/50 rounded-bento p-5 shadow-bento">
              <h3 className="text-sm font-bold text-text-primary mb-4 flex items-center gap-2">
                <FileText size={16} className="text-primary" />
                Tailored Resume Content
              </h3>
              <div className="space-y-4">
                {tailoredContent.summary && (
                  <div>
                    <p className="text-xs font-semibold text-text-secondary/60 mb-1">Professional Summary</p>
                    <p className="text-xs text-text-secondary bg-dark-50 rounded-bento p-3">{tailoredContent.summary}</p>
                  </div>
                )}
                {tailoredContent.skillsToEmphasize.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-text-secondary/60 mb-2">Skills to Emphasize</p>
                    <div className="flex flex-wrap gap-1.5">
                      {tailoredContent.skillsToEmphasize.map(s => <Badge key={s} color="green">{s}</Badge>)}
                    </div>
                  </div>
                )}
                {tailoredContent.experienceHighlights.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-text-secondary/60 mb-2">Experience Highlights</p>
                    <div className="space-y-2">
                      {tailoredContent.experienceHighlights.map(h => (
                        <div key={h.id} className="bg-dark-50 rounded-bento p-3">
                          <ul className="space-y-1">
                            {h.tailoredBullets.map((b, i) => (
                              <li key={i} className="text-xs text-text-secondary flex items-start gap-2">
                                <span className="text-primary mt-0.5">•</span>
                                {b}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {tailoredContent.suggestedFormatting.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-text-secondary/60 mb-2">Formatting Tips</p>
                    <div className="bg-surface-highest border border-primary/30 rounded-bento p-3 space-y-1">
                      {tailoredContent.suggestedFormatting.map((t, i) => (
                        <p key={i} className="text-xs text-primary">• {t}</p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {analysis && !tailoredContent && <AnalysisResults analysis={analysis} />}

          {error && !analysis && (
            <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-bento">
              <AlertCircle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-red-800">Analysis Failed</p>
                <p className="text-xs text-red-600 mt-1">{error}</p>
                <p className="text-xs text-red-500 mt-2">
                  Check your API key and model name in Settings, then try again.
                </p>
              </div>
            </div>
          )}

          {!analysis && !isRunning && !error && (
            <div className="flex flex-col items-center justify-center py-16 text-text-secondary/30">
              <div className="w-14 h-14 rounded-bento bg-surface-highest flex items-center justify-center mb-4">
                <Zap size={24} className="text-brand-300" />
              </div>
              <p className="text-sm font-semibold text-text-secondary/50">Ready to analyze</p>
              <p className="text-xs mt-1">Paste a job description and run the AI pipeline.</p>
            </div>
          )}
        </div>
      </div>

      {/* Save Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-surface-high rounded-bento p-6 w-full max-w-md shadow-bento">
            <h3 className="text-sm font-bold text-text-primary mb-4">Save Resume</h3>
            <p className="text-xs text-text-secondary/60 mb-4">
              Save this resume version for future reference. Each saved resume keeps its job description and AI analysis.
            </p>
            <Input
              label="Resume Name"
              value={resumeName}
              onChange={e => setResumeName(e.target.value)}
              placeholder="e.g., Google SWE Application"
              hint={`Saves with job: ${jobDescription.split('\n')[0].slice(0, 40)}...`}
            />
            <div className="flex items-center gap-3 mt-4">
              <Button onClick={handleSaveResume} className="flex-1 justify-center">
                <Save size={14} />
                Save Resume
              </Button>
              <Button variant="secondary" onClick={() => setShowSaveModal(false)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AnalysisResults({ analysis }: { analysis: AIAnalysisResult }) {
  const [open, setOpen] = useState<string | null>('overview');

  const sections = [
    { id: 'overview',   label: 'Job Overview',     content: <JobOverview analysis={analysis} /> },
    { id: 'match',      label: 'Profile Match',     content: <ProfileMatchView match={analysis.profileMatch} /> },
    { id: 'strategy',   label: 'Resume Strategy',   content: <StrategyView strategy={analysis.strategy} /> },
    { id: 'keywords',   label: 'Keyword Analysis',  content: <KeywordsView kw={analysis.keywordOptimization} /> },
    { id: 'ats',        label: 'ATS Review',        content: <ATSView ats={analysis.atsReview} /> },
    { id: 'recruiter',  label: 'Recruiter Review',  content: <RecruiterView rec={analysis.recruiterReview} /> },
    { id: 'audit',      label: 'Quality Audit',     content: <AuditView audit={analysis.qualityAudit} /> },
  ];

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-bold text-text-primary">Analysis Results</h3>
      {sections.map(s => (
        <div key={s.id} className="bg-surface-high border border-outline rounded-bento overflow-hidden shadow-bento">
          <button
            onClick={() => setOpen(open === s.id ? null : s.id)}
            className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-dark-50 transition-colors"
          >
            <span className="text-sm font-semibold text-dark-800">{s.label}</span>
            <ChevronRight size={14} className={`text-text-secondary/40 transition-transform ${open === s.id ? 'rotate-90' : ''}`} />
          </button>
          {open === s.id && <div className="px-4 pb-4 border-t border-outline">{s.content}</div>}
        </div>
      ))}
    </div>
  );
}

function JobOverview({ analysis }: { analysis: AIAnalysisResult }) {
  const j = analysis.jobAnalysis;
  return (
    <div className="pt-3 space-y-3">
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="bg-dark-50 rounded-bento px-3 py-2"><span className="text-text-secondary/50">Seniority</span><div className="font-semibold text-text-primary mt-0.5">{j.seniority || '—'}</div></div>
        <div className="bg-dark-50 rounded-bento px-3 py-2"><span className="text-text-secondary/50">Industry</span><div className="font-semibold text-text-primary mt-0.5">{j.industry || '—'}</div></div>
        <div className="bg-dark-50 rounded-bento px-3 py-2"><span className="text-text-secondary/50">Role Type</span><div className="font-semibold text-text-primary mt-0.5">{j.roleType || '—'}</div></div>
        <div className="bg-dark-50 rounded-bento px-3 py-2"><span className="text-text-secondary/50">Company</span><div className="font-semibold text-text-primary mt-0.5">{j.companyType || '—'}</div></div>
      </div>
      <TagList title="Required Skills" tags={j.requiredSkills} color="red" />
      <TagList title="Keywords" tags={j.keywords.slice(0, 12)} color="blue" />
      <TagList title="Technologies" tags={j.technologies} color="gray" />
      {j.summary && <p className="text-xs text-text-secondary/60 italic">{j.summary}</p>}
    </div>
  );
}

function ProfileMatchView({ match }: { match: AIAnalysisResult['profileMatch'] }) {
  return (
    <div className="pt-3 space-y-3">
      <ScoreBar label="Match Score" value={match.matchScore} />
      <TagList title="Matching Skills" tags={match.matchingSkills} color="green" />
      <TagList title="Missing Skills" tags={match.missingSkills} color="red" />
      <BulletList title="Recommendations" items={match.recommendations} />
      {match.summary && <p className="text-xs text-text-secondary/60 italic">{match.summary}</p>}
    </div>
  );
}

function StrategyView({ strategy }: { strategy: AIAnalysisResult['strategy'] }) {
  return (
    <div className="pt-3 space-y-3">
      <BulletList title="Content to Emphasize" items={strategy.contentToEmphasize} />
      <BulletList title="Content to Minimize" items={strategy.contentToMinimize} />
      <BulletList title="Tone Recommendations" items={strategy.toneRecommendations} />
      {strategy.summary && <p className="text-xs text-text-secondary/60 italic">{strategy.summary}</p>}
    </div>
  );
}

function KeywordsView({ kw }: { kw: AIAnalysisResult['keywordOptimization'] }) {
  return (
    <div className="pt-3 space-y-3">
      <ScoreBar label="Density Score" value={kw.densityScore} />
      <TagList title="Covered Keywords" tags={kw.coveredKeywords} color="green" />
      <TagList title="Missing Keywords" tags={kw.missingKeywords} color="red" />
      <BulletList title="Suggested Phrases" items={kw.suggestedPhrases} />
    </div>
  );
}

function ATSView({ ats }: { ats: AIAnalysisResult['atsReview'] }) {
  return (
    <div className="pt-3 space-y-3">
      <ScoreBar label="ATS Score" value={ats.score} />
      <BulletList title="Passed Checks" items={ats.passedChecks} icon="check" />
      <BulletList title="Failed Checks" items={ats.failedChecks} icon="x" />
      <BulletList title="Suggestions" items={ats.suggestions} />
    </div>
  );
}

function RecruiterView({ rec }: { rec: AIAnalysisResult['recruiterReview'] }) {
  return (
    <div className="pt-3 space-y-3">
      <ScoreBar label="Recruiter Score" value={rec.score} />
      {rec.firstImpression && (
        <div className="p-3 bg-surface-highest border border-primary/30 rounded-bento">
          <p className="text-xs text-primary font-semibold mb-1">First Impression</p>
          <p className="text-xs text-text-secondary">{rec.firstImpression}</p>
        </div>
      )}
      <BulletList title="Strengths" items={rec.strengths} icon="check" />
      <BulletList title="Weaknesses" items={rec.weaknesses} icon="x" />
      <BulletList title="Suggestions" items={rec.suggestions} />
    </div>
  );
}

function AuditView({ audit }: { audit: AIAnalysisResult['qualityAudit'] }) {
  return (
    <div className="pt-3 space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <ScoreBar label="Overall" value={audit.overallScore} />
        <ScoreBar label="Impact" value={audit.impactScore} />
        <ScoreBar label="Clarity" value={audit.clarityScore} />
        <ScoreBar label="Relevance" value={audit.relevanceScore} />
      </div>
      <BulletList title="Issues" items={audit.issues} icon="x" />
      <BulletList title="Recommendations" items={audit.recommendations} />
      {audit.finalVerdict && (
        <div className="p-3 bg-primary rounded-bento">
          <p className="text-xs text-blue-200 font-semibold mb-1">Final Verdict</p>
          <p className="text-xs text-white">{audit.finalVerdict}</p>
        </div>
      )}
    </div>
  );
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  const score = Math.min(100, Math.max(0, value || 0));
  const color = score >= 75 ? 'bg-emerald-500' : score >= 50 ? 'bg-amber-400' : 'bg-red-500';
  const textColor = score >= 75 ? 'text-emerald-600' : score >= 50 ? 'text-amber-600' : 'text-red-500';
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-medium text-text-secondary">{label}</span>
        <span className={`text-xs font-extrabold ${textColor}`}>{score}</span>
      </div>
      <div className="w-full bg-surface-highest rounded-sm h-2 overflow-hidden">
        <div className={`h-2 rounded-sm transition-all duration-500 ${color}`} style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}

function TagList({ title, tags, color }: { title: string; tags: string[]; color: string }) {
  if (!tags?.length) return null;
  return (
    <div>
      <p className="text-xs font-semibold text-text-secondary/60 mb-2">{title}</p>
      <div className="flex flex-wrap gap-1.5">
        {tags.map(t => <Badge key={t} color={color}>{t}</Badge>)}
      </div>
    </div>
  );
}

function BulletList({ title, items, icon }: { title: string; items: string[]; icon?: 'check' | 'x' }) {
  if (!items?.length) return null;
  return (
    <div>
      <p className="text-xs font-semibold text-text-secondary/60 mb-2">{title}</p>
      <ul className="space-y-1.5">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-xs text-text-secondary">
            <span className={`flex-shrink-0 mt-0.5 font-bold ${icon === 'check' ? 'text-emerald-500' : icon === 'x' ? 'text-red-400' : 'text-brand-400'}`}>
              {icon === 'check' ? '✓' : icon === 'x' ? '✗' : '•'}
            </span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}


