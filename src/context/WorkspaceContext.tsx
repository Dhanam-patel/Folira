import { createContext, useContext, useState, ReactNode } from 'react';
import { AgentProgress, TailoredResumeContent, runFullAnalysis, generateTailoredResume } from '../lib/agents';
import { AIAnalysisResult } from '../types/resume';
import { useProfile } from './ProfileContext';
import { useAI } from './AIContext';
import { useApp } from './AppContext';
import { useNavigate } from 'react-router-dom';

interface WorkspaceContextValue {
  jobDescription: string;
  setJobDescription: (v: string) => void;
  agentProgress: AgentProgress[];
  isRunning: boolean;
  analysis: AIAnalysisResult | null;
  error: string | null;
  activeAgent: string | null;
  tailoredContent: TailoredResumeContent | null;
  isGenerating: boolean;
  resumeName: string;
  setResumeName: (v: string) => void;
  showSaveModal: boolean;
  setShowSaveModal: (v: boolean) => void;
  handleRun: () => Promise<void>;
  handleGenerateTailoredResume: () => Promise<void>;
  handleSaveResume: () => void;
  getAgentStatus: (name: string) => AgentProgress['status'];
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { profile, currentResume, setCurrentResume, addResume } = useProfile();
  const { config } = useAI();
  const { showToast } = useApp();
  const navigate = useNavigate();

  const [jobDescription, setJobDescription] = useState(currentResume.jobDescription || '');
  const [agentProgress, setAgentProgress] = useState<AgentProgress[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(currentResume.aiAnalysis ?? null);
  const [error, setError] = useState<string | null>(null);
  const [activeAgent, setActiveAgent] = useState<string | null>(null);

  const [tailoredContent, setTailoredContent] = useState<TailoredResumeContent | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [resumeName, setResumeName] = useState('');
  const [showSaveModal, setShowSaveModal] = useState(false);

  const hasKey = !!(config.geminiKey || config.huggingfaceKey);
  const hasModel = !!(config.geminiModel || config.huggingfaceModel);

  // Sync job description from currentResume when it changes?
  // Since we want this to be persistent, we only initialize it. We can leave syncing out 
  // so the user doesn't lose text when just switching tabs, but they can still "Load" a resume.

  const buildScores = (analysisResult: AIAnalysisResult) => {
    return {
      overall: Math.round((analysisResult.qualityAudit.overallScore + analysisResult.atsReview.score + analysisResult.recruiterReview.score) / 3),
      ats: analysisResult.atsReview.score,
      recruiter: analysisResult.recruiterReview.score,
      keywordCoverage: analysisResult.keywordOptimization.densityScore,
      skillRelevance: analysisResult.profileMatch.matchScore,
      experienceRelevance: analysisResult.profileMatch.matchScore,
      projectRelevance: analysisResult.profileMatch.matchScore,
      impactStatements: analysisResult.qualityAudit.impactScore,
      readability: analysisResult.qualityAudit.clarityScore,
      formatting: 85,
      density: analysisResult.keywordOptimization.densityScore,
      missingKeywords: analysisResult.keywordOptimization.missingKeywords,
      missingSkills: analysisResult.profileMatch.missingSkills,
      suggestions: [...analysisResult.atsReview.suggestions, ...analysisResult.recruiterReview.suggestions].slice(0, 8),
      weaknesses: analysisResult.recruiterReview.weaknesses,
      strengths: analysisResult.recruiterReview.strengths,
    };
  };

  const handleRun = async () => {
    if (!jobDescription.trim()) { showToast('Paste a job description first', 'error'); return; }
    if (!hasKey || !hasModel) {
      navigate('/app/settings');
      showToast(!hasKey ? 'Configure your API key in Settings first' : 'Set a model name in Settings first', 'error');
      return;
    }

    setIsRunning(true);
    setError(null);
    setAnalysis(null);
    setAgentProgress([]);
    setTailoredContent(null);

    try {
      const result = await runFullAnalysis(config, jobDescription, profile, (p) => {
        setActiveAgent(p.agent);
        setAgentProgress(prev => {
          const next = [...prev];
          const idx = next.findIndex(a => a.agent === p.agent);
          if (idx >= 0) next[idx] = p; else next.push(p);
          return next;
        });
      });
      
      setAnalysis(result);
      setCurrentResume({
        ...currentResume, 
        jobDescription,
        aiAnalysis: result,
        scores: buildScores(result),
        updatedAt: new Date().toISOString(),
      });
      showToast('Analysis complete!', 'success');
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'Unknown error';
      setError(errorMessage);
      showToast(`Analysis failed: ${errorMessage}`, 'error');
    } finally {
      setIsRunning(false);
      setActiveAgent(null);
    }
  };

  const handleGenerateTailoredResume = async () => {
    if (!analysis) return;

    setIsGenerating(true);
    try {
      const content = await generateTailoredResume(config, profile, jobDescription, analysis);
      setTailoredContent(content);
      setCurrentResume({
        ...currentResume,
        tailoredContent: content,
        updatedAt: new Date().toISOString(),
      });
      showToast('Tailored resume generated!', 'success');
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'Unknown error';
      showToast(`Generation failed: ${errorMessage}`, 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveResume = () => {
    if (!resumeName.trim()) {
      showToast('Enter a name for this resume', 'error');
      return;
    }

    const jobTitle = jobDescription.split('\n')[0].slice(0, 50) || 'Custom Resume';
    const name = resumeName.trim() || jobTitle;

    addResume(
      name,
      jobDescription,
      analysis,
      currentResume.scores,
      tailoredContent
    );
    showToast(`Resume "${name}" saved!`, 'success');
    setShowSaveModal(false);
    setResumeName('');
  };

  const getAgentStatus = (name: string): AgentProgress['status'] =>
    agentProgress.find(a => a.agent === name)?.status ?? 'idle';

  return (
    <WorkspaceContext.Provider value={{
      jobDescription, setJobDescription,
      agentProgress, isRunning, analysis, error, activeAgent,
      tailoredContent, isGenerating,
      resumeName, setResumeName,
      showSaveModal, setShowSaveModal,
      handleRun, handleGenerateTailoredResume, handleSaveResume,
      getAgentStatus,
    }}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be inside WorkspaceProvider');
  return ctx;
}
