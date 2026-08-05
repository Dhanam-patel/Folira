import { AppProvider } from './context/AppContext';
import { ProfileProvider } from './context/ProfileContext';
import { AIProvider_ } from './context/AIContext';
import { WorkspaceProvider } from './context/WorkspaceContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Toast } from './components/Toast';
import { Onboarding } from './views/Onboarding';
import { ProfileEditor } from './views/ProfileEditor';
import { Workspace } from './views/Workspace';
import { ResumePreview } from './views/ResumePreview';
import { Scores } from './views/Scores';
import { Settings } from './views/Settings';
import { ResumesDashboard } from './views/ResumesDashboard';
import { BrowserRouter, Routes, Route, Outlet, Navigate } from 'react-router-dom';

function DashboardLayout() {
  return (
    <div className="flex h-screen overflow-hidden bg-surface print:block print:h-auto print:bg-white print:overflow-visible">
      <div className="print:hidden h-full">
        <Sidebar />
      </div>
      <div className="flex-1 flex flex-col overflow-hidden print:block print:overflow-visible">
        <div className="print:hidden">
          <Header />
        </div>
        <main className="flex-1 flex overflow-hidden print:block print:overflow-visible relative">
          <Outlet />
        </main>
      </div>
      <div className="print:hidden">
        <Toast />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <ProfileProvider>
          <AIProvider_>
            <WorkspaceProvider>
              <Routes>
                <Route path="/" element={<><Onboarding /><Toast /></>} />
                <Route path="/app" element={<DashboardLayout />}>
                  <Route index element={<Navigate to="resumes" replace />} />
                  <Route path="resumes" element={<ResumesDashboard />} />
                  <Route path="profile" element={<ProfileEditor />} />
                  <Route path="workspace" element={<Workspace />} />
                  <Route path="preview" element={<ResumePreview />} />
                  <Route path="scores" element={<Scores />} />
                  <Route path="settings" element={<Settings />} />
                </Route>
              </Routes>
            </WorkspaceProvider>
          </AIProvider_>
        </ProfileProvider>
      </AppProvider>
    </BrowserRouter>
  );
}
