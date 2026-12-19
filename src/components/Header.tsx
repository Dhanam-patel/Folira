import React, { useEffect, useState } from 'react';
import { Save, Download, RefreshCw, Sparkles, AlertTriangle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useLocation } from 'react-router-dom';

type AppView = 'onboarding' | 'profile' | 'workspace' | 'preview' | 'scores' | 'settings' | 'resumes';
import { useProfile } from '../context/ProfileContext';
import { exportProfilePackage } from '../lib/profilePackage';

const VIEW_META: Record<AppView, { title: string; badge?: string }> = {
  onboarding: { title: 'Welcome to Folira AI' },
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

  const [showSaveModal, setShowSaveModal] = useState(false);

  const handleExport = React.useCallback(() => {
    exportProfilePackage(profile, resumes);
    showToast('Profile package downloaded', 'success');
  }, [profile, resumes, showToast]);

  const handleSaveClick = () => {
    setShowSaveModal(true);
  };

  const confirmSaveAndExport = async () => {
    handleExport();
    await saveProfile(); // clears the dirty state
    setShowSaveModal(false);
  };

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. To save successfully, export the JSON profile before leaving.';
        return e.returnValue;
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  // Auto-export feature (runs every 5 minutes)
  useEffect(() => {
    const AUTO_EXPORT_INTERVAL = 5 * 60 * 1000; // 5 minutes

    const interval = setInterval(() => {
      if (isDirty && profile.personal.name) {
        handleExport();
        saveProfile();
      }
    }, AUTO_EXPORT_INTERVAL);

    return () => clearInterval(interval);
  }, [isDirty, profile.personal.name, handleExport, saveProfile]);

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
            onClick={handleSaveClick}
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

      {showSaveModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-surface rounded-xl shadow-2xl border border-outline w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-4 border-b border-outline">
              <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
                <AlertTriangle className="text-primary" size={20} />
                Save & Export Required
              </h3>
              <button onClick={() => setShowSaveModal(false)} className="text-text-muted hover:text-text-primary transition-colors">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 text-sm text-text-secondary leading-relaxed">
              Since this application runs entirely locally in your browser, 
              <strong className="text-text-primary"> you must export your profile as a JSON file to save your progress permanently.</strong>
              <br /><br />
              If you close this app without exporting, all your data and changes will be lost.
            </div>
            <div className="p-4 border-t border-outline flex justify-end gap-3 bg-surface-high">
              <button 
                onClick={() => setShowSaveModal(false)}
                className="px-4 py-2 text-sm font-semibold text-text-secondary hover:text-text-primary hover:bg-surface-highest rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={confirmSaveAndExport}
                className="px-4 py-2 text-sm font-bold text-surface-lowest bg-primary hover:bg-primary-hover shadow-glow-subtle rounded-lg transition-all flex items-center gap-2"
              >
                <Download size={16} />
                Export JSON Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
