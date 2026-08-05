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

type Mode = 'hero' | 'create' | 'upload' | 'resume-import';

export function Onboarding() {
  const [loaderFinished, setLoaderFinished] = useState(() => !!sessionStorage.getItem('hasSeenFolioLoader'));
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

  // HERO (Landing Page Redesign)
  return (
    <>
      {!loaderFinished && <PremiumLoader onComplete={() => setLoaderFinished(true)} />}
    <div className="relative w-full max-w-[100vw] min-h-screen bg-black text-[#ffffff] overflow-x-hidden overflow-y-auto">
      
      {/* Scroll Progress Bar */}
      <motion.div className="fixed top-0 left-0 h-[3px] bg-primary z-[100] origin-left w-full" style={{ scaleX: scrollYProgress }}></motion.div>

      {/* 1. Navbar */}
      <motion.nav style={{ backgroundColor: navBg, backdropFilter: navBlur, borderBottomColor: navBorder }} className="sticky top-0 z-50 flex items-center justify-between px-8 py-4 max-w-7xl mx-auto border-b border-transparent">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-primary rounded-sm flex items-center justify-center shadow-glow-subtle">
            <Grid size={15} className="text-surface-lowest" />
          </div>
          <span className="font-bold text-text-primary text-xl font-display tracking-tight">Folio</span>
        </div>
        
        <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-text-secondary">
          <a href="#" className="hover:text-white transition-colors">Home</a>
          <a href="#get-started" className="hover:text-white transition-colors">Upload</a>
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#testimonials" className="hover:text-white transition-colors">Testimonials</a>
        </div>

        <div className="flex items-center gap-4">
          <button onClick={() => setMode('create')} className="btn-primary text-sm shadow-[0_0_15px_rgba(255,51,102,0.4)]">
            Get Started <ArrowRight size={14} className="ml-1" />
          </button>
        </div>
      </motion.nav>

      {/* 2. Hero Section */}
      <section 
        className="relative w-full min-h-[calc(100vh-80px)] flex items-center bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url(/herobg.png)' }}
      >
        {/* Gradient blend overlay to smoothly transition the bottom of the image into the page background */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black pointer-events-none"></div>

        <motion.div 
          initial="hidden" 
          animate={loaderFinished ? "visible" : "hidden"} 
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
          }}
          className="max-w-7xl mx-auto w-full px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-12 relative z-10"
        >
          {/* Left: Copy & Buttons */}
          <div className="z-10">
            <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } } }} className="inline-block mb-6 uppercase tracking-widest text-primary text-[10px] font-bold">
              AI Powered <span className="text-text-muted mx-2">•</span> Career Ready <span className="text-text-muted mx-2">•</span> Open Source
            </motion.div>
            <motion.h1 variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } } }} className="text-5xl lg:text-7xl font-display font-bold leading-[1.05] tracking-tight mb-6 text-white">
              Turn Your Resume Into Opportunities<span className="text-primary">.</span>
            </motion.h1>
            <motion.p variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } } }} className="text-lg text-text-secondary leading-relaxed mb-10 max-w-md">
              AI-powered resume builder, portfolio website and career tools to help you stand out and get hired.
            </motion.p>
            
            <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } } }} className="flex items-center gap-4 mb-10">
            <button onClick={() => setMode('create')} className="btn-primary text-base py-3 px-6 rounded-sm shadow-[0_0_20px_rgba(255,51,102,0.4)]">
              Get Started For Free <ArrowRight size={16} className="ml-1" />
            </button>
            <button onClick={handleLoadDemo} disabled={isDemoLoading} className="flex items-center gap-2 text-text-primary border border-outline hover:border-primary/50 bg-surface-high hover:bg-surface-highest py-3 px-6 rounded-sm font-bold transition-all text-sm min-w-[140px] justify-center disabled:opacity-70 disabled:cursor-wait">
              {isDemoLoading ? <Loader2 size={16} className="animate-spin text-primary" /> : "Demo Profile"}
            </button>
            </motion.div>

          {/* Social Proof Avatars */}
          <motion.div variants={{ hidden: { opacity: 0, x: -20 }, visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } } }} className="flex items-center gap-4">
            <div className="flex -space-x-3">
              <div className="w-9 h-9 rounded-full bg-surface-high border-2 border-surface-lowest overflow-hidden"><img src="https://i.pravatar.cc/100?img=33" alt="" /></div>
              <div className="w-9 h-9 rounded-full bg-surface-high border-2 border-surface-lowest overflow-hidden"><img src="https://i.pravatar.cc/100?img=47" alt="" /></div>
              <div className="w-9 h-9 rounded-full bg-surface-high border-2 border-surface-lowest overflow-hidden"><img src="https://i.pravatar.cc/100?img=12" alt="" /></div>
              <div className="w-9 h-9 rounded-full bg-surface-high border-2 border-surface-lowest overflow-hidden"><img src="https://i.pravatar.cc/100?img=41" alt="" /></div>
            </div>
            <p className="text-xs font-medium text-text-secondary">Loved by <strong className="text-white">10K+</strong> users worldwide</p>
          </motion.div>
        </div>

        {/* Empty right column for grid layout so the background image shows clearly */}
        <div className="hidden lg:block"></div>
        </motion.div>
      </section>

      {/* 2.5 "Get Started Now" 3-Option Block (User Request) */}
      <section id="get-started" className="max-w-4xl mx-auto px-8 pt-20 pb-20 mt-20 relative z-20">
        <div className="bg-[#101014] border border-[#27272a] rounded-2xl p-6 shadow-bento flex flex-col md:flex-row items-center gap-6 justify-between">
          
          {/* Option 1: Upload PDF/Resume */}
          <button onClick={() => setMode('resume-import')} className="flex-1 flex flex-col items-center justify-center border border-[#27272a] border-dashed hover:border-primary bg-[#09090b] hover:bg-primary/5 rounded-xl p-8 transition-all group w-full">
            <Upload size={24} className="text-primary mb-3 group-hover:-translate-y-1 transition-transform" />
            <span className="text-sm font-bold text-white mb-1">Upload Your Resume</span>
            <span className="text-xs text-text-muted text-center">Drag & drop your resume PDF here<br/>or click to browse</span>
          </button>

          <div className="flex-shrink-0 text-[10px] uppercase font-bold text-text-muted w-8 h-8 flex items-center justify-center rounded-full bg-[#09090b] border border-[#27272a]">OR</div>

          {/* Option 2, 3 & 4: Import Backup / Create / Demo */}
          <div className="flex-1 flex flex-col gap-4 w-full">
            <button onClick={() => setMode('upload')} className="flex items-center justify-center gap-2 bg-surface-highest hover:bg-surface-high border border-outline text-white font-semibold py-3 rounded-xl transition-all text-sm">
              <FileJson size={16} className="text-text-muted" /> Import Backup (.json)
            </button>
            <button onClick={() => setMode('create')} className="flex items-center justify-center gap-2 bg-transparent border border-[#27272a] hover:border-primary hover:bg-primary/5 text-primary font-semibold py-3 rounded-xl transition-all text-sm">
              Generate Portfolio <ArrowRight size={14} />
            </button>
            <button onClick={handleLoadDemo} disabled={isDemoLoading} className="flex items-center justify-center gap-2 bg-transparent border border-[#27272a] hover:border-primary/50 text-text-secondary hover:text-white font-semibold py-3 rounded-xl transition-all text-sm disabled:opacity-70 disabled:cursor-wait">
              {isDemoLoading ? <Loader2 size={16} className="animate-spin text-primary" /> : "Load Demo Profile"}
            </button>
          </div>
        </div>
      </section>

      {/* 4. Features Bento Box */}
      <section id="features" className="max-w-7xl mx-auto px-8 pb-32 pt-12">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] mb-4">Powerful Features</p>
            <h2 className="text-4xl font-display font-bold text-white tracking-tight">Everything You Need<br/>To Get Hired<span className="text-primary">.</span></h2>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Framer Motion Wrapper for cards */}
          {[
            { icon: <Zap size={24}/>, title: "AI Resume Builder", desc: "Create ATS-friendly resumes that highlight your strengths." },
            { icon: <Target size={24}/>, title: "Portfolio Website", desc: "Build a personal portfolio website in minutes." },
            { icon: <CheckCircle size={24}/>, title: "AI Review & Score", desc: "Get AI feedback and improve your resume." },
            { icon: <FileText size={24}/>, title: "Interview Prep", desc: "Practice interviews and ace your next one." },
          ].map((f, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.5, delay: i * 0.1 }} whileHover={{ y: -6 }} className="bg-[#101014] border border-[#27272a] hover:border-primary/50 hover:bg-[#141419] rounded-2xl p-8 transition-all group flex flex-col items-start cursor-pointer">
              <div className="text-primary mb-6">{f.icon}</div>
              <h3 className="text-lg font-bold text-white mb-3">{f.title}</h3>
              <p className="text-sm text-text-muted leading-relaxed mb-8">{f.desc}</p>
              <ArrowRight size={16} className="text-primary mt-auto opacity-0 group-hover:opacity-100 group-hover:translate-x-2 transition-all" />
            </motion.div>
          ))}
        </div>
      </section>

      {/* 5. Showcase */}
      <section className="max-w-7xl mx-auto px-8 pb-32 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div>
          <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] mb-4">Showcase</p>
          <h2 className="text-4xl lg:text-5xl font-display font-bold text-white tracking-tight leading-tight mb-6">One Resume.<br/>Unlimited Possibilities<span className="text-primary">.</span></h2>
          <p className="text-text-secondary text-base mb-8 max-w-sm">Convert your resume into a professional portfolio website and unlock new career opportunities.</p>
          
          <ul className="space-y-4 mb-10">
            {['ATS Optimized', 'Custom Portfolio', 'Job-Ready Tools'].map((item, i) => (
              <li key={i} className="flex items-center gap-3 text-sm text-white font-semibold">
                <CheckCircle size={16} className="text-primary" /> {item}
              </li>
            ))}
          </ul>
          
          <button onClick={() => setMode('create')} className="btn-primary py-3 px-6 shadow-glow-subtle hover:shadow-glow-primary">
            Get Started For Free <ArrowRight size={16} className="ml-1" />
          </button>
        </div>
        
        <div className="relative h-[400px] flex items-center justify-center">
          <div className="absolute inset-0 bg-pixel-pattern opacity-40 mix-blend-screen scale-110 pointer-events-none"></div>
          
          {/* Animated Resume Card (Left) */}
          <motion.div 
            initial={{ x: -150, opacity: 0, rotate: -7, scale: 0.92, filter: 'blur(12px)' }}
            whileInView={{ x: -40, opacity: 1, rotate: -3, scale: 0.95, filter: 'blur(0px)' }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="absolute z-10 w-[280px] h-[380px] bg-white rounded-xl shadow-2xl p-6 flex flex-col gap-3"
          >
            <div className="h-6 w-1/2 bg-gray-200 rounded mb-2"></div>
            <div className="h-2 w-full bg-gray-100 rounded"></div>
            <div className="h-2 w-5/6 bg-gray-100 rounded"></div>
            <div className="h-2 w-full bg-gray-100 rounded"></div>
            <div className="h-2 w-4/6 bg-gray-100 rounded mb-4"></div>
            <div className="h-4 w-1/3 bg-gray-200 rounded mb-2"></div>
            <div className="h-2 w-full bg-gray-100 rounded"></div>
            <div className="h-2 w-full bg-gray-100 rounded"></div>
            <div className="h-2 w-5/6 bg-gray-100 rounded"></div>
          </motion.div>

          {/* Animated Dashboard Card (Right) */}
          <motion.div 
            initial={{ x: 150, opacity: 0, rotate: 8, scale: 0.95 }}
            whileInView={{ x: 40, opacity: 1, rotate: 0, scale: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="absolute z-20 bg-[#101014] border border-[#27272a] rounded-xl shadow-2xl overflow-hidden w-[360px]"
          >
            {/* Header mock */}
            <div className="flex justify-between items-center p-4 border-b border-[#27272a]">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-surface-highest"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-surface-highest"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-surface-highest"></div>
              </div>
              <div className="text-[8px] flex gap-4 text-text-muted">
                <span>About</span><span>Projects</span><span>Experience</span><span>Contact</span>
              </div>
            </div>
            {/* Content mock */}
            <div className="p-8 relative h-[350px] overflow-hidden">
               {/* Pixel art head overlay effect */}
               <div className="absolute right-0 bottom-0 w-64 h-64 opacity-50 bg-[url('https://i.imgur.com/your-pixel-head-placeholder.png')] bg-contain bg-no-repeat bg-right-bottom mix-blend-screen"></div>
               
               <h3 className="text-2xl font-display font-bold text-white mb-2 relative z-10">Hi, I'm Your Name<br/>Software Engineer</h3>
               <p className="text-[10px] text-text-muted max-w-[200px] mb-6 relative z-10">Passionate about building scalable web applications and exceptional digital experiences.</p>
               
               <div className="flex gap-3 mb-10 relative z-10">
                 <div className="bg-primary text-white text-[9px] px-3 py-1.5 rounded-sm font-bold">View Projects</div>
                 <div className="border border-[#27272a] text-white text-[9px] px-3 py-1.5 rounded-sm font-bold">Download CV</div>
               </div>
               
               <div className="text-[10px] font-bold text-white mb-3 relative z-10">Featured Projects</div>
               <div className="grid grid-cols-4 gap-3 relative z-10">
                 <div className="h-16 bg-surface-highest rounded-sm border border-[#27272a]"></div>
                 <div className="h-16 bg-surface-highest rounded-sm border border-[#27272a]"></div>
                 <div className="h-16 bg-surface-highest rounded-sm border border-[#27272a]"></div>
                 <div className="h-16 bg-surface-highest rounded-sm border border-[#27272a]"></div>
               </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 6. Stats Bar */}
      <section className="max-w-7xl mx-auto px-8 pb-32">
        <div className="bg-[#101014] border border-[#27272a] rounded-2xl p-10 grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-[#27272a]/50">
          <div className="text-center px-4">
            <div className="text-4xl font-display font-black text-primary mb-2">10K+</div>
            <div className="text-xs font-bold text-text-secondary">Active Users</div>
          </div>
          <div className="text-center px-4">
            <div className="text-4xl font-display font-black text-primary mb-2">50K+</div>
            <div className="text-xs font-bold text-text-secondary">Resumes Built</div>
          </div>
          <div className="text-center px-4">
            <div className="text-4xl font-display font-black text-primary mb-2">95%</div>
            <div className="text-xs font-bold text-text-secondary">Interview Success</div>
          </div>
          <div className="text-center px-4">
            <div className="text-4xl font-display font-black text-primary mb-2">4.9/5</div>
          <div className="text-xs font-bold text-text-secondary">User Rating</div>
          </div>
        </div>
      </section>

      {/* 7. Testimonials */}
      <section id="testimonials" className="max-w-7xl mx-auto px-8 pb-32">
        <div className="flex items-end justify-between mb-12">
          <div>
            <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] mb-4">Love From Our Users</p>
            <h2 className="text-3xl lg:text-4xl font-display font-bold text-white tracking-tight leading-tight">Helping Professionals<br/>Land Their Dream Jobs<span className="text-primary">.</span></h2>
          </div>
          <div className="text-right flex flex-col items-end">
            <div className="flex text-primary mb-2">
              <Star size={14} className="fill-primary" /><Star size={14} className="fill-primary" /><Star size={14} className="fill-primary" /><Star size={14} className="fill-primary" /><Star size={14} className="fill-primary" />
            </div>
            <p className="text-xs text-text-muted">4.9 out of 5 from 10,000+ reviews</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
           {/* Navigation arrows removed as requested */}

           {[
             { name: "Arjun Mehta", role: "Software Engineer", quote: "Folio helped me create a resume and portfolio that got me interviews at top tech companies." },
             { name: "Priya Sharma", role: "Product Designer", quote: "The AI suggestions and portfolio builder are absolutely game-changing!" },
             { name: "Rohan Verma", role: "Data Scientist", quote: "Best resume builder I've ever used. Super easy and effective." }
           ].map((t, i) => (
             <div key={i} className="bg-[#101014] border border-[#27272a] rounded-2xl p-6 shadow-bento">
               <div className="flex items-center gap-3 mb-4">
                 <div className="w-10 h-10 rounded-full bg-surface-highest border border-outline overflow-hidden">
                   <img src={`https://i.pravatar.cc/150?img=${i+10}`} alt={t.name} />
                 </div>
                 <div>
                   <h4 className="text-sm font-bold text-white">{t.name}</h4>
                   <p className="text-[10px] text-text-muted uppercase tracking-wider">{t.role}</p>
                 </div>
               </div>
               <p className="text-sm text-text-secondary leading-relaxed">"{t.quote}"</p>
             </div>
           ))}
        </div>
      </section>

      {/* 8. Bottom CTA */}
      <section className="max-w-7xl mx-auto px-8 pb-32">
        <div className="bg-[#101014] border border-[#27272a] rounded-3xl p-12 flex flex-col md:flex-row items-center justify-between relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-pixel-pattern opacity-20 mask-radial-fade"></div>
          <div className="relative z-10 mb-6 md:mb-0">
            <h2 className="text-3xl font-display font-bold text-white mb-3">Ready to build your future?</h2>
            <p className="text-text-secondary text-sm">Join 10,000+ professionals who've already<br/>elevated their careers with Folio.</p>
          </div>
          <motion.button 
             onClick={() => setMode('create')} 
             animate={{ boxShadow: ['0px 0px 0px rgba(255,51,102,0)', '0px 0px 30px rgba(255,51,102,0.6)', '0px 0px 0px rgba(255,51,102,0)'] }}
             transition={{ duration: 2, repeat: Infinity, repeatDelay: 4 }}
             className="btn-primary py-4 px-8 text-sm relative z-10 rounded-sm"
          >
            Create Your Resume Now <ArrowRight size={16} className="ml-1" />
          </motion.button>
        </div>
      </section>

      {/* 9. Footer */}
      <footer id="pricing" className="border-t border-[#27272a] bg-[#0a0a0c] pt-24 pb-8">
        <div className="max-w-7xl mx-auto px-8 grid grid-cols-2 md:grid-cols-5 gap-8 mb-16">
          <div className="col-span-2">
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-8 h-8 bg-primary rounded-sm flex items-center justify-center">
                <Grid size={15} className="text-white" />
              </div>
              <span className="font-bold text-text-primary text-xl font-display tracking-tight">Folio</span>
            </div>
            <p className="text-xs text-text-muted mb-6 max-w-xs leading-relaxed">AI-powered resume builder, portfolio website and career tools to help you stand out and get hired.</p>
            <p className="text-[10px] text-text-muted/50">© 2026 Folio. All rights reserved.</p>
          </div>
          
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Product</h4>
            <ul className="space-y-3 text-sm text-text-secondary">
              <li><a href="#" className="hover:text-primary transition-colors">Features</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Templates</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Pricing</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Updates</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Resources</h4>
            <ul className="space-y-3 text-sm text-text-secondary">
              <li><a href="#" className="hover:text-primary transition-colors">Docs</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Blog</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Guides</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Help Center</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Company</h4>
            <ul className="space-y-3 text-sm text-text-secondary">
              <li><a href="#" className="hover:text-primary transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Contact</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Privacy Policy</a></li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
    </>
  );
}
