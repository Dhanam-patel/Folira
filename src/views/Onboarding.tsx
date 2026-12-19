import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { PremiumLoader } from '../components/PremiumLoader';
import { Upload, Plus, FileJson, ArrowRight, CheckCircle, Zap, Target, FileText, FileSearch, Loader2, AlertCircle, Settings, ExternalLink, FileUp, Link as LinkIcon, Mail, Github, Linkedin, Star, Grid } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useProfile } from '../context/ProfileContext';
import { useAI } from '../context/AIContext';
import { EMPTY_PROFILE, Profile } from '../types/profile';
import { parseProfilePackage } from '../lib/profilePackage';
import { parseResumeWithAI, buildProfileFromParsedData } from '../lib/resumeParser';
import { parsePDF, categorizeLinks, ParsedPDFResult } from '../lib/pdfParser';
import { Input, Textarea, Button, Badge } from '../components/ui';
import { DEMO_PROFILE } from '../lib/demoProfile';
import { ConduitHero } from './ConduitHero';

type Mode = 'hero' | 'create' | 'upload' | 'resume-import';

export function Onboarding() {
  const [loaderFinished, setLoaderFinished] = useState(() => !!sessionStorage.getItem('hasSeenFoliraLoader'));
  const { scrollYProgress } = useScroll();
  const navBg = useTransform(scrollYProgress, [0, 0.05], ['rgba(0,0,0,0)', 'rgba(0,0,0,0.8)']);
  const navBlur = useTransform(scrollYProgress, [0, 0.05], ['blur(0px)', 'blur(12px)']);
  const navBorder = useTransform(scrollYProgress, [0, 0.05], ['rgba(255,255,255,0)', 'rgba(255,255,255,0.1)']);

  const [mode, setMode] = useState<Mode>('hero');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const { showToast } = useApp();
  const navigate = useNavigate();
  const { setProfile, setResumes } = useProfile();
  const { config } = useAI();

  // Resume import state
  const [resumeText, setResumeText] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState('');
  const [pdfResult, setPdfResult] = useState<ParsedPDFResult | null>(null);
  const pdfFileRef = useRef<HTMLInputElement>(null);

  
  const hasAIConfig = !!(config.geminiKey || config.huggingfaceKey);

  const handleCreate = () => {
    if (!name.trim()) { setError('Name is required'); return; }
    const profile: Profile = { ...EMPTY_PROFILE, id: undefined, personal: { ...EMPTY_PROFILE.personal, name: name.trim(), email: email.trim() } };
    setProfile(profile);
    showToast('Profile created! Fill in your details.', 'success');
    navigate('/app/resumes');
  };

  const [isDemoLoading, setIsDemoLoading] = useState(false);

  const handleLoadDemo = () => {
    setIsDemoLoading(true);
    setTimeout(() => {
      setProfile(DEMO_PROFILE);
      showToast('Demo profile loaded', 'success');
      navigate('/app/resumes');
      setIsDemoLoading(false);
    }, 1200); // 1.2 second loading simulation
  };

  const handleFile = async (file: File) => {
    setError('');
    try {
      const text = await file.text();
      const { profile, resumes } = parseProfilePackage(text);
      setProfile(profile);
      if (resumes && resumes.length > 0) {
        setResumes(resumes);
      }
      setUploadSuccess(true);
      setTimeout(() => { showToast('Profile imported successfully', 'success'); navigate('/app/resumes'); }, 700);
    } catch {
      setError('Invalid profile package. Upload a valid .json file.');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleParseResume = async () => {
    if (!resumeText.trim()) {
      setParseError('Please paste your resume content or upload a PDF');
      return;
    }
    if (!hasAIConfig) {
      setParseError('Please configure your AI key in Settings first');
      return;
    }

    setIsParsing(true);
    setParseError('');

    try {
      const parsedData = await parseResumeWithAI(config, resumeText);

      // Auto-populate links from PDF if available
      if (pdfResult) {
        const categorized = categorizeLinks(pdfResult.links);
        if (categorized.linkedin.length > 0) {
          parsedData.personal.linkedin = categorized.linkedin[0];
        }
        if (categorized.github.length > 0) {
          parsedData.personal.github = categorized.github[0];
        }
        if (categorized.emails.length > 0 && !parsedData.personal.email) {
          parsedData.personal.email = categorized.emails[0];
        }
        if (categorized.websites.length > 0 && !parsedData.personal.website) {
          parsedData.personal.website = categorized.websites[0];
        }
      }

      const profile = buildProfileFromParsedData(parsedData);
      setProfile(profile);
      showToast('Resume parsed successfully! Review and save your profile.', 'success');
      navigate('/app/resumes');
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to parse resume';
      setParseError(msg);
      showToast(`Parsing failed: ${msg}`, 'error');
    } finally {
      setIsParsing(false);
    }
  };

  const handlePDFUpload = async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setParseError('Please upload a PDF file');
      return;
    }

    setIsParsing(true);
    setParseError('');
    setPdfResult(null);

    try {
      const result = await parsePDF(file);
      setPdfResult(result);
      setResumeText(result.text);
      showToast(`PDF parsed! ${result.metadata.pageCount} pages, ${result.links.length} links found. Review and parse with AI.`, 'success');
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to parse PDF';
      setParseError(msg);
      showToast(`PDF parsing failed: ${msg}`, 'error');
    } finally {
      setIsParsing(false);
    }
  };

  if (mode === 'create') {
    return (
      <div className="flex-1 min-h-screen bg-grid bg-surface-lowest flex items-center justify-center p-8">
        <div className="bg-surface-high border border-outline rounded-bento p-8 w-full max-w-md shadow-bento animate-fade-up">
          <button onClick={() => setMode('hero')} className="text-xs text-text-secondary hover:text-text-primary mb-6 flex items-center gap-1 font-medium">
            ← Back
          </button>
          <div className="w-10 h-10 bg-primary rounded-bento flex items-center justify-center mb-5 shadow-glow-subtle">
            <Plus size={18} className="text-white" />
          </div>
          <h2 className="text-2xl font-display font-extrabold text-text-primary mb-1 tracking-tight">Create profile</h2>
          <p className="text-sm text-text-secondary/60 mb-6">Start building your professional profile from scratch.</p>
          <div className="space-y-4">
            <Input label="Full Name *" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Alex Johnson" autoFocus />
            <Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="alex@example.com" />
            {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
            <button onClick={handleCreate} className="btn-primary w-full justify-center py-3 mt-2 text-sm">
              Create Profile <ArrowRight size={15} />
            </button>
            <div className="flex items-center gap-2 my-1">
              <hr className="flex-1 border-outline" />
              <span className="text-xs text-text-secondary/40 font-medium">or</span>
              <hr className="flex-1 border-outline" />
            </div>
            <button onClick={handleLoadDemo} className="w-full text-sm text-primary hover:text-primary font-semibold py-2.5 border border-primary/50 hover:border-primary hover:bg-surface-highest rounded-bento transition-all">
              Load demo profile (Alex Carter)
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'upload') {
    return (
      <div className="flex-1 min-h-screen bg-grid bg-surface-lowest flex items-center justify-center p-8">
        <div className="bg-surface-high border border-outline rounded-bento p-8 w-full max-w-md shadow-bento animate-fade-up">
          <button onClick={() => setMode('hero')} className="text-xs text-text-secondary hover:text-text-primary mb-6 flex items-center gap-1 font-medium">
            ← Back
          </button>
          <div className="w-10 h-10 bg-surface-lowest rounded-bento flex items-center justify-center mb-5">
            <Upload size={18} className="text-white" />
          </div>
          <h2 className="text-2xl font-display font-extrabold text-text-primary mb-1 tracking-tight">Import profile</h2>
          <p className="text-sm text-text-secondary/60 mb-6">Restore a previously exported profile package.</p>
          {uploadSuccess ? (
            <div className="flex flex-col items-center py-10 text-primary">
              <CheckCircle size={44} className="mb-3" />
              <p className="font-bold text-text-primary">Profile imported!</p>
            </div>
          ) : (
            <div
              onDrop={handleDrop}
              onDragOver={e => e.preventDefault()}
              onClick={() => fileRef.current?.click()}
              className="border-2 border-dashed border-primary/50 hover:border-primary rounded-bento p-10 flex flex-col items-center cursor-pointer transition-all group bg-surface-highest/30 hover:bg-surface-highest"
            >
              <FileJson size={32} className="text-primary group-hover:text-primary mb-3 transition-colors" />
              <p className="text-sm font-semibold text-text-secondary mb-1">Drop your profile package here</p>
              <p className="text-xs text-text-secondary/50">or click to browse · .json files only</p>
              <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
            </div>
          )}
          {error && <p className="text-xs text-red-500 font-medium mt-3">{error}</p>}
        </div>
      </div>
    );
  }

  if (mode === 'resume-import') {
    return (
      <div className="flex-1 min-h-screen bg-grid bg-surface-lowest flex items-center justify-center p-8">
        <div className="bg-surface-high border border-outline rounded-bento p-8 w-full max-w-2xl shadow-bento animate-fade-up">
          <button onClick={() => setMode('hero')} className="text-xs text-text-secondary hover:text-text-primary mb-6 flex items-center gap-1 font-medium">
            ← Back
          </button>
          <div className="w-10 h-10 bg-surface-highest rounded-bento flex items-center justify-center mb-5 shadow-md border border-primary/30">
            <FileSearch size={18} className="text-primary" />
          </div>
          <h2 className="text-2xl font-display font-extrabold text-text-primary mb-1 tracking-tight">Import from Resume</h2>
          <p className="text-sm text-text-secondary/60 mb-6">
            Paste your existing resume content and our AI will extract your profile details automatically.
          </p>

          {!hasAIConfig && (
            <div className="flex items-start gap-3 p-4 bg-surface-lowest border border-primary/50 rounded-bento mb-5">
              <AlertCircle size={18} className="text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-primary">AI Provider Required</p>
                <p className="text-xs text-text-secondary mt-1">
                  Configure your Gemini or HuggingFace API key in Settings to use this feature.
                </p>
                <button
                  onClick={() => navigate('/app/settings')}
                  className="inline-flex items-center gap-1 text-xs text-primary font-semibold mt-2 hover:underline"
                >
                  <Settings size={12} />
                  Open Settings <ExternalLink size={10} />
                </button>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {/* PDF Upload Section */}
            <div>
              <label className="text-xs font-semibold text-text-secondary mb-2 block">Upload PDF Resume</label>
              <div
                onClick={() => pdfFileRef.current?.click()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files[0];
                  if (file) handlePDFUpload(file);
                }}
                onDragOver={(e) => e.preventDefault()}
                className="border-2 border-dashed border-outline hover:border-primary rounded-bento p-6 flex flex-col items-center cursor-pointer transition-all group bg-surface-lowest/30 hover:bg-surface-lowest"
              >
                <FileUp size={28} className="text-text-muted group-hover:text-primary mb-2 transition-colors" />
                <p className="text-sm font-semibold text-text-secondary mb-1">Drop PDF or click to upload</p>
                <p className="text-xs text-text-secondary/50">PDF files only · we'll extract text and links</p>
                <input
                  ref={pdfFileRef}
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handlePDFUpload(e.target.files[0])}
                />
              </div>
            </div>

            {/* PDF Result Preview */}
            {pdfResult && (
              <div className="bg-surface-lowest border border-outline rounded-bento p-4">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle size={16} className="text-primary" />
                  <span className="text-sm font-semibold text-text-primary">
                    PDF Parsed ({pdfResult.metadata.pageCount} pages)
                  </span>
                </div>
                <div className="space-y-2">
                  {pdfResult.metadata.author && (
                    <p className="text-xs text-text-secondary"><span className="font-medium">Author:</span> {pdfResult.metadata.author}</p>
                  )}
                  {pdfResult.links.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-text-secondary mb-1.5 flex items-center gap-1.5">
                        <LinkIcon size={12} />
                        Found {pdfResult.links.length} link{pdfResult.links.length !== 1 ? 's' : ''}:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {(() => {
                          const categorized = categorizeLinks(pdfResult.links);
                          return (
                            <>
                              {categorized.linkedin.map(l => (
                                <Badge key={l} color="blue"><Linkedin size={10} className="mr-1" />LinkedIn</Badge>
                              ))}
                              {categorized.github.map(l => (
                                <Badge key={l} color="gray"><Github size={10} className="mr-1" />GitHub</Badge>
                              ))}
                              {categorized.emails.map(e => (
                                <Badge key={e} color="red"><Mail size={10} className="mr-1" />{e}</Badge>
                              ))}
                              {categorized.websites.slice(0, 2).map(w => (
                                <Badge key={w} color="green">{new URL(w).hostname}</Badge>
                              ))}
                              {categorized.other.length > 0 && (
                                <Badge color="gray">+{categorized.other.length} more</Badge>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Text Input */}
            <div>
              <label className="text-xs font-semibold text-text-secondary mb-2 block">Or paste resume text</label>
              <Textarea
                value={resumeText}
                onChange={e => {
                  setResumeText(e.target.value);
                  setPdfResult(null); // Clear PDF result when manually editing
                }}
                placeholder="Paste your resume content here...&#10;&#10;Include:&#10;- Contact information (name, email, phone, location)&#10;- Professional summary/objective&#10;- Work experience with responsibilities&#10;- Education&#10;- Skills and technologies&#10;- Projects, certifications, achievements"
                rows={10}
                className="text-xs leading-relaxed"
              />
            </div>

            {parseError && (
              <div className="flex items-center gap-2 p-3 bg-primary/10 border border-primary/30 rounded-bento">
                <AlertCircle size={14} className="text-primary" />
                <p className="text-xs text-primary font-medium">{parseError}</p>
              </div>
            )}

            <div className="flex items-center gap-3">
              <Button
                onClick={handleParseResume}
                disabled={isParsing || !resumeText.trim() || !hasAIConfig}
                loading={isParsing}
                className="flex-1 justify-center py-3"
              >
                {isParsing ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Parsing Resume...
                  </>
                ) : (
                  <>
                    <FileSearch size={14} />
                    Parse Resume with AI
                  </>
                )}
              </Button>
            </div>

            <div className="flex items-center gap-2 my-2">
              <hr className="flex-1 border-outline" />
              <span className="text-xs text-text-secondary/40 font-medium">or</span>
              <hr className="flex-1 border-outline" />
            </div>

            <button
              onClick={handleLoadDemo}
              className="w-full text-sm text-primary hover:text-primary-hover font-semibold py-2.5 border border-primary/50 hover:border-primary hover:bg-surface-highest rounded-bento transition-all"
            >
              Load demo profile instead (Alex Carter)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // HERO (Conduit-styled Landing Page)
  return (
    <>
      {!loaderFinished && <PremiumLoader onComplete={() => setLoaderFinished(true)} />}
      <ConduitHero
        onCreate={() => setMode('create')}
        onUpload={() => setMode('upload')}
        onImport={() => setMode('resume-import')}
        onLoadDemo={handleLoadDemo}
        isDemoLoading={isDemoLoading}
      />
    </>
  );
}
