import React from 'react';
import { User, FileText, BarChart3, Settings, Zap, Download, Grid, Briefcase } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useProfile } from '../context/ProfileContext';

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

const NAV: NavItem[] = [
  { id: 'resumes',   label: 'Resumes',       icon: <Briefcase size={17} /> },
  { id: 'profile',   label: 'Profile',       icon: <User size={17} /> },
  { id: 'workspace', label: 'Workspace',     icon: <Zap size={17} /> },
  { id: 'preview',   label: 'Resume',         icon: <FileText size={17} /> },
  { id: 'scores',    label: 'Intelligence',   icon: <BarChart3 size={17} /> },
  { id: 'settings',  label: 'Settings',       icon: <Settings size={17} /> },
];

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const view = location.pathname.split('/').pop();
  const { profile, saveProfile, isDirty } = useProfile();
  const hasProfile = !!profile.personal.name;

  return (
    <aside className="w-64 min-h-screen bg-surface-lowest border-r border-outline flex flex-col flex-shrink-0">
      {/* Logo */}
      <div className="px-5 pt-8 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-sm flex items-center justify-center flex-shrink-0 shadow-glow-subtle">
            <Grid size={18} className="text-surface-lowest" />
          </div>
          <div>
            <span className="text-text-primary font-display font-bold text-xl tracking-tight uppercase">Folira AI</span>
            <div className="text-primary text-[9px] font-bold uppercase tracking-[0.2em] mt-0.5">Built Block by Block</div>
          </div>
        </div>
      </div>

      {/* Profile chip */}
      {hasProfile && (
        <div className="mx-4 mb-6 bg-surface border border-outline rounded-bento px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-sm bg-surface-highest border border-outline flex items-center justify-center flex-shrink-0 text-xs font-bold text-text-primary">
              {profile.personal.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-text-primary text-xs font-bold truncate tracking-wide">{profile.personal.name}</p>
              <p className="text-text-muted text-[10px] truncate tracking-wider uppercase mt-0.5">v{profile.version}</p>
            </div>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-4 space-y-1">
        <div className="text-[10px] font-bold uppercase tracking-widest text-text-muted px-3 mb-4 mt-2">Navigation</div>
        {NAV.map(item => {
          const active = view === item.id;
          const disabled = !hasProfile && item.id !== 'settings';
          return (
            <button
              key={item.id}
              onClick={() => !disabled && navigate(`/app/${item.id}`)}
              disabled={disabled}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-bento text-sm font-medium transition-all duration-200 ${
                active
                  ? 'bg-surface-high text-primary border border-outline shadow-bento'
                  : disabled
                  ? 'text-text-muted/30 cursor-not-allowed'
                  : 'text-text-secondary hover:bg-surface hover:text-text-primary border border-transparent hover:border-outline/50'
              }`}
            >
              <span className={`flex-shrink-0 ${active ? 'text-primary drop-shadow-[0_0_8px_rgba(255,51,102,0.5)]' : ''}`}>{item.icon}</span>
              <span className="flex-1 text-left tracking-wide font-bold">{item.label}</span>
              {active && <div className="w-1.5 h-1.5 rounded-full bg-primary shadow-glow-primary"></div>}
            </button>
          );
        })}
      </nav>

      {/* Footer actions */}
      <div className="p-4 space-y-3 mt-4">
        {isDirty && (
          <button
            onClick={saveProfile}
            className="w-full btn-primary py-3 justify-center text-[13px]"
          >
            Save Changes
          </button>
        )}
        <button
          onClick={() => navigate('/')}
          className="w-full btn-secondary py-3 justify-center text-[12px] font-bold tracking-widest uppercase border-dashed"
        >
          <Download size={14} className="mr-1.5" />
          Import
        </button>
      </div>
    </aside>
  );
}
