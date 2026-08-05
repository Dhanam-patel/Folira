const fs = require('fs');
const path = require('path');

function replaceInFile(filePath, replacements) {
  let content = fs.readFileSync(filePath, 'utf8');
  for (const r of replacements) {
    content = content.replace(r.search, r.replace);
  }
  fs.writeFileSync(filePath, content);
}

// 1. AppContext.tsx
replaceInFile('src/context/AppContext.tsx', [
  { search: /export type AppView =[\s\S]*?;/, replace: '' },
  { search: /view: AppView;/g, replace: '' },
  { search: /setView: \(v: AppView\) => void;/g, replace: '' },
  { search: /const \[view, setView\] = useState<AppView>\('onboarding'\);/g, replace: '' },
  { search: /view, setView, /g, replace: '' }
]);

// 2. App.tsx
const appTsx = `import { AppProvider } from './context/AppContext';
import { ProfileProvider } from './context/ProfileContext';
import { AIProvider_ } from './context/AIContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Toast } from './components/Toast';
import { Onboarding } from './views/Onboarding';
import { ProfileEditor } from './views/ProfileEditor';
import { Workspace } from './views/Workspace';
import { ResumePreview } from './views/ResumePreview';
import { Scores } from './views/Scores';
import { Settings } from './views/Settings';
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';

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
            <Routes>
              <Route path="/" element={<><Onboarding /><Toast /></>} />
              <Route path="/app" element={<DashboardLayout />}>
                <Route path="profile" element={<ProfileEditor />} />
                <Route path="workspace" element={<Workspace />} />
                <Route path="preview" element={<ResumePreview />} />
                <Route path="scores" element={<Scores />} />
                <Route path="settings" element={<Settings />} />
              </Route>
            </Routes>
          </AIProvider_>
        </ProfileProvider>
      </AppProvider>
    </BrowserRouter>
  );
}
`;
fs.writeFileSync('src/App.tsx', appTsx);

// 3. Onboarding.tsx
replaceInFile('src/views/Onboarding.tsx', [
  { search: /const \{ setView, showToast \} = useApp\(\);/g, replace: "const { showToast } = useApp();\n  const navigate = require('react-router-dom').useNavigate();" },
  { search: /setView\('profile'\)/g, replace: "navigate('/app/profile')" },
  { search: /setView\('settings'\)/g, replace: "navigate('/app/settings')" },
  // Ensure import
  { search: /import \{ useState, useRef, useEffect \} from 'react';/, replace: "import { useState, useRef, useEffect } from 'react';\nimport { useNavigate } from 'react-router-dom';" },
  // Fix the require I just injected
  { search: /require\('react-router-dom'\)\.useNavigate\(\)/, replace: "useNavigate()" }
]);

// 4. Sidebar.tsx
replaceInFile('src/components/Sidebar.tsx', [
  { search: /const \{ view, setView \} = useApp\(\);/g, replace: "const location = require('react-router-dom').useLocation();\n  const view = location.pathname.split('/').pop();" },
  { search: /import \{ useApp \} from '\.\.\/context\/AppContext';/, replace: "import { useLocation, Link } from 'react-router-dom';" },
  // Replace <button onClick={() => setView(id)}> with <Link to={`/app/${id}`}>
  { search: /<button\n\s*key=\{id\}\n\s*onClick=\{\(\) => setView\(id as any\)\}/g, replace: "<Link\n        key={id}\n        to={`/app/${id}`}" },
  { search: /<\/button>/g, replace: "</Link>" }
]);
let sidebarContent = fs.readFileSync('src/components/Sidebar.tsx', 'utf8');
sidebarContent = sidebarContent.replace(/require\('react-router-dom'\)\.useLocation\(\)/, 'useLocation()');
fs.writeFileSync('src/components/Sidebar.tsx', sidebarContent);

// 5. Header.tsx
replaceInFile('src/components/Header.tsx', [
  { search: /const \{ view, setView \} = useApp\(\);/g, replace: "const location = require('react-router-dom').useLocation();\n  const navigate = require('react-router-dom').useNavigate();\n  const view = location.pathname.split('/').pop();" },
  { search: /import \{ useApp \} from '\.\.\/context\/AppContext';/, replace: "import { useLocation, useNavigate } from 'react-router-dom';" },
  { search: /setView\('preview'\)/g, replace: "navigate('/app/preview')" },
  { search: /setView\('scores'\)/g, replace: "navigate('/app/scores')" },
  { search: /setView\('workspace'\)/g, replace: "navigate('/app/workspace')" }
]);
let headerContent = fs.readFileSync('src/components/Header.tsx', 'utf8');
headerContent = headerContent.replace(/require\('react-router-dom'\)\.useLocation\(\)/, 'useLocation()');
headerContent = headerContent.replace(/require\('react-router-dom'\)\.useNavigate\(\)/, 'useNavigate()');
fs.writeFileSync('src/components/Header.tsx', headerContent);

// 6. Workspace.tsx
replaceInFile('src/views/Workspace.tsx', [
  { search: /const \{ setView \} = useApp\(\);/g, replace: "const navigate = require('react-router-dom').useNavigate();" },
  { search: /import \{ useApp \} from '\.\.\/context\/AppContext';/, replace: "import { useNavigate } from 'react-router-dom';" },
  { search: /setView\('profile'\)/g, replace: "navigate('/app/profile')" }
]);
let workspaceContent = fs.readFileSync('src/views/Workspace.tsx', 'utf8');
workspaceContent = workspaceContent.replace(/require\('react-router-dom'\)\.useNavigate\(\)/, 'useNavigate()');
fs.writeFileSync('src/views/Workspace.tsx', workspaceContent);

console.log('Routing update complete.');
