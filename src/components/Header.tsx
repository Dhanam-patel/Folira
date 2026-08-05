import { Save, Download, RefreshCw, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useLocation } from 'react-router-dom';

type AppView = 'onboarding' | 'profile' | 'workspace' | 'preview' | 'scores' | 'settings' | 'resumes';
import { useProfile } from '../context/ProfileContext';
import { exportProfilePackage } from '../lib/profilePackage';

const VIEW_META: Record<AppView, { title: string; badge?: string }> = {
  onboarding: { title: 'Welcome to Folio AI' },
  resumes:    { title: 'Resumes Dashboard',     badge: 'Manage' },
  profile:    { title: 'Profile Editor',        badge: 'Data Core' },
  workspace:  { title: 'AI Workspace',          badge: 'Intelligence' },
  preview:    { title: 'Resume Preview',        badge: 'Format Output' },
  scores:     { title: 'Resume Intelligence',   badge: 'Analysis' },
  settings:   { title: 'Settings',              badge: 'System Config' },
};

export function Header() {
  const location = useLocation();
  const view = (location.pathname.split('/').pop() || 'onboarding') as AppView;
  const { showToast } = useApp();
  const { profile, resumes, saveProfile, isDirty, isLoading } = useProfile();
  const meta = VIEW_META[view];

  const handleSave = async () => {
    await saveProfile();
    showToast('Profile saved successfully', 'success');
  };

  const handleExport = () => {
    exportProfilePackage(profile, resumes);
    showToast('Profile package downloaded', 'success');
  };

  return (
    <header className="h-16 bg-surface border-b border-outline flex items-center px-6 gap-4 flex-shrink-0 sticky top-0 z-10">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <h1 className="text-text-primary font-display font-bold text-sm tracking-widest uppercase">{meta.title}</h1>
        {meta.badge && (
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-primary/10 text-primary border border-primary/30 text-[9px] font-bold uppercase tracking-[0.2em] rounded-sm">
            <Sparkles size={9} />
            {meta.badge}
          </span>
        )}
      </div>

      {view !== 'onboarding' && profile.personal.name && (
        <div className="flex items-center gap-3">
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest text-text-secondary hover:text-text-primary hover:bg-surface-highest rounded-bento transition-colors border border-transparent hover:border-outline"
          >
            <Download size={13} />
            Export
          </button>
          <button
            onClick={handleSave}
            disabled={!isDirty || isLoading}
            className={`flex items-center gap-1.5 px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest rounded-bento transition-all ${
              isDirty
                ? 'bg-primary text-surface-lowest hover:bg-primary-hover shadow-glow-subtle'
                : 'bg-surface-high text-text-muted/40 cursor-not-allowed border border-outline/30'
            }`}
          >
            {isLoading ? <RefreshCw size={12} className="animate-spin" /> : <Save size={12} />}
            {isLoading ? 'Saving…' : 'Save'}
          </button>
        </div>
      )}
    </header>
  );
}
