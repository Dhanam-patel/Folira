import { useState } from 'react';
import { useProfile } from '../context/ProfileContext';
import { useNavigate } from 'react-router-dom';
import { Briefcase, FileText, Plus, Trash2, Copy, Target, CheckCircle, Zap, Home } from 'lucide-react';
import { Button, Input, Badge } from '../components/ui';

export function ResumesDashboard() {
  const { resumes, currentResume, setCurrentResume, addResume, deleteResume } = useProfile();
  const navigate = useNavigate();

  const [showSaveModal, setShowSaveModal] = useState(false);
  const [newResumeName, setNewResumeName] = useState('');
  const [resumeToDuplicate, setResumeToDuplicate] = useState<string | null>(null);

  const handleDuplicate = () => {
    if (!newResumeName.trim() || !resumeToDuplicate) return;
    const source = resumes.find(r => r.id === resumeToDuplicate) || currentResume;

    const duplicated = addResume(
      newResumeName.trim(),
      source.jobDescription,
      source.aiAnalysis,
      source.scores,
      source.tailoredContent
    );
    setCurrentResume(duplicated);
    setShowSaveModal(false);
    setNewResumeName('');
    setResumeToDuplicate(null);
  };

  const openDuplicateModal = (id: string) => {
    setResumeToDuplicate(id);
    const source = resumes.find(r => r.id === id);
    if (source) {
      setNewResumeName(`${source.name} (Copy)`);
    }
    setShowSaveModal(true);
  };

  const handleOpenResume = (id: string, path: string) => {
    const resume = resumes.find(r => r.id === id);
    if (resume) {
      setCurrentResume(resume);
      navigate(path);
    }
  };

  const createBlankResume = () => {
    const newResume = addResume(
      'Untitled Resume',
      '',
      null,
      null
    );
    setCurrentResume(newResume);
    navigate('/app/workspace');
  };

  return (
    <div className="flex-1 overflow-y-auto bg-surface p-8">
      <div className="max-w-5xl mx-auto space-y-8">

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-text-primary">Your Resumes</h1>
            <p className="text-sm text-text-secondary mt-1">Manage and tailor your resumes for different opportunities.</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="secondary" onClick={() => navigate('/')}>
              <Home size={16} />
              Home
            </Button>
            <Button onClick={createBlankResume}>
              <Plus size={16} />
              Create Blank Resume
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {resumes.map(r => {
            const isActive = currentResume.id === r.id;
            const hasScores = !!r.scores;

            return (
              <div
                key={r.id}
                className={`relative group bg-surface-high border rounded-xl overflow-hidden flex flex-col transition-all ${isActive ? 'border-primary/50 shadow-glow-subtle' : 'border-outline hover:border-outline/80 hover:bg-surface-highest'
                  }`}
              >
                {isActive && (
                  <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-primary to-blue-400" />
                )}

                <div className="p-5 flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2 max-w-[65%]">
                      <FileText size={16} className={isActive ? 'text-primary' : 'text-text-secondary/60'} />
                      <h3 className="text-sm font-bold text-text-primary truncate">{r.name}</h3>
                    </div>
                    {isActive && <Badge color="blue" className="ml-auto mr-12">Active</Badge>}
                  </div>

                  {r.jobDescription ? (
                    <div className="mb-4 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs text-text-secondary/60 uppercase font-semibold tracking-wide">
                        <Target size={12} /> Target Role
                      </div>
                      <p className="text-xs text-text-secondary line-clamp-2">
                        {r.jobDescription}
                      </p>
                    </div>
                  ) : (
                    <div className="mb-4">
                      <p className="text-xs text-text-secondary/40 italic">No job description attached</p>
                    </div>
                  )}

                  {hasScores && (
                    <div className="flex items-center gap-4 py-2 border-t border-outline/50 mt-auto">
                      <div className="flex items-center gap-1.5">
                        <Zap size={14} className={r.scores!.overall >= 80 ? 'text-emerald-500' : 'text-amber-500'} />
                        <span className="text-xs font-bold text-text-primary">{r.scores!.overall}% Match</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle size={14} className="text-blue-400" />
                        <span className="text-xs font-medium text-text-secondary">{r.scores!.ats}% ATS</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 border-t border-outline bg-surface/50">
                  <button
                    onClick={() => handleOpenResume(r.id, '/app/workspace')}
                    className="p-3 text-xs font-medium text-text-secondary hover:text-primary hover:bg-primary/5 transition-colors border-r border-outline"
                  >
                    Workspace
                  </button>
                  <button
                    onClick={() => handleOpenResume(r.id, '/app/preview')}
                    className="p-3 text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-surface-highest transition-colors"
                  >
                    Preview
                  </button>
                </div>

                {/* Quick actions overlay - moved below to prevent overlap */}
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                  {!isActive && (
                    <button
                      onClick={() => handleOpenResume(r.id, '/app/preview')}
                      className="p-1.5 bg-surface rounded shadow border border-outline text-text-secondary hover:text-primary hover:border-primary/30 transition-colors"
                      title="Open Resume"
                    >
                      <FileText size={14} />
                    </button>
                  )}
                  <button
                    onClick={() => openDuplicateModal(r.id)}
                    className="p-1.5 bg-surface rounded shadow border border-outline text-text-secondary hover:text-primary hover:border-primary/30 transition-colors"
                    title="Duplicate Resume"
                  >
                    <Copy size={14} />
                  </button>
                  {resumes.length > 1 && (
                    <button
                      onClick={() => deleteResume(r.id)}
                      className="p-1.5 bg-surface rounded shadow border border-outline text-text-secondary hover:text-red-500 hover:border-red-500/30 transition-colors"
                      title="Delete Resume"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Save New Version Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100]">
          <div className="bg-surface-high rounded-bento p-6 w-full max-w-md shadow-bento border border-outline">
            <h3 className="text-sm font-bold text-text-primary mb-4 flex items-center gap-2">
              <Copy size={16} className="text-primary" />
              Duplicate Resume
            </h3>
            <p className="text-xs text-text-secondary/60 mb-5">
              Create a copy of this resume. All content, section ordering, and AI scores will be copied.
            </p>
            <Input
              label="New Resume Name"
              value={newResumeName}
              onChange={e => setNewResumeName(e.target.value)}
              placeholder="e.g., Apple Frontend Engineer"
              autoFocus
            />
            <div className="flex items-center gap-3 mt-6">
              <Button onClick={handleDuplicate} disabled={!newResumeName.trim()} className="flex-1 justify-center">
                Save Copy
              </Button>
              <Button variant="secondary" onClick={() => { setShowSaveModal(false); setResumeToDuplicate(null); }}>Cancel</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
