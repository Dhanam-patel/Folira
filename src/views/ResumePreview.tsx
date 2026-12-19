import { useState, useRef, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import { Download, ToggleLeft, ToggleRight, GripVertical, FileText, Copy, Save, Loader2, AlertTriangle } from 'lucide-react';
import { Input, Button } from '../components/ui';
import { useProfile, useSectionConfig } from '../context/ProfileContext';
import { SectionKey, SECTION_LABELS } from '../types/resume';
import { HarvardResume } from './resume/HarvardResume';

export function ResumePreview() {
  const { profile, currentResume, setCurrentResume, addResume } = useProfile();
  const { toggleSection, reorderSections } = useSectionConfig();
  const printRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<SectionKey | null>(null);
  const [dragOver, setDragOver] = useState<SectionKey | null>(null);

  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showSummary, setShowSummary] = useState(true);
  const [overflowPx, setOverflowPx] = useState(0);

  useEffect(() => {
    const el = printRef.current;
    if (!el) return;
    const checkHeight = () => {
      const height = el.scrollHeight;
      setOverflowPx(height > 1056 ? height - 1056 : 0);
    };
    checkHeight();
    const observer = new ResizeObserver(checkHeight);
    observer.observe(el);
    return () => observer.disconnect();
  }, [currentResume, showSummary]);
  const [newResumeName, setNewResumeName] = useState('');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const visibleSections = currentResume.sectionOrder.filter(
    s => !currentResume.hiddenSections.includes(s)
  );

  const handleDragStart = (key: SectionKey) => setDragging(key);
  const handleDragOver = (e: React.DragEvent, key: SectionKey) => { e.preventDefault(); setDragOver(key); };
  const handleDrop = (targetKey: SectionKey) => {
    if (!dragging || dragging === targetKey) { setDragging(null); setDragOver(null); return; }
    const order = [...currentResume.sectionOrder];
    const fromIdx = order.indexOf(dragging);
    const toIdx = order.indexOf(targetKey);
    order.splice(fromIdx, 1);
    order.splice(toIdx, 0, dragging);
    reorderSections(order);
    setDragging(null); setDragOver(null);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadWord = () => {
    if (!printRef.current) return;
    const html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:w="urn:schemas-microsoft-com:office:word"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8" />
        <title>${profile.personal.name || 'Resume'}</title>
        <style>
          @page { size: letter; margin: 0.5in; }
          body { font-family: 'Latin Modern Roman', 'Times New Roman', serif; color: #000; }
        </style>
      </head>
      <body>${printRef.current.innerHTML}</body>
      </html>`;
    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(profile.personal.name || 'Resume').replace(/\s+/g, '_')}_Resume.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDuplicate = () => {
    if (!newResumeName.trim()) return;
    const duplicated = addResume(
      newResumeName.trim(),
      currentResume.jobDescription,
      currentResume.aiAnalysis,
      currentResume.scores,
      currentResume.tailoredContent
    );
    setCurrentResume(duplicated);
    setShowSaveModal(false);
    setNewResumeName('');
  };

  return (
    <div className="flex-1 flex overflow-hidden bg-surface print:block print:overflow-visible print:bg-surface-high">
      {/* Section controls */}
      <div className="w-52 bg-surface-high border-r border-outline flex-shrink-0 flex flex-col print:hidden">

        <div className="p-4 border-b border-outline">
          <div className="flex items-center gap-2">
            <FileText size={14} className="text-primary" />
            <h3 className="text-xs font-bold text-text-primary uppercase tracking-wide">Sections</h3>
          </div>
          <p className="text-[10px] text-text-secondary/50 mt-1">Drag to reorder · toggle on/off</p>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          <div
            className={`flex items-center gap-2 px-2.5 py-2 rounded-bento transition-all border border-transparent hover:border-outline hover:bg-dark-50 ${!showSummary ? 'opacity-40' : ''}`}
          >
            <span className={`flex-1 text-xs font-medium truncate ${!showSummary ? 'text-text-secondary/30' : 'text-text-secondary'}`}>
              Description / Summary
            </span>
            <button
              onClick={() => setShowSummary(prev => !prev)}
              className={`flex-shrink-0 transition-colors ${!showSummary ? 'text-text-secondary/20 hover:text-text-secondary/50' : 'text-primary hover:text-primary'}`}
            >
              {showSummary ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
            </button>
          </div>
          {currentResume.sectionOrder.map(key => {
            const isHidden = currentResume.hiddenSections.includes(key);
            const isDragOver = dragOver === key;

            return (
              <div
                key={key}
                draggable
                onDragStart={() => handleDragStart(key)}
                onDragOver={e => handleDragOver(e, key)}
                onDrop={() => handleDrop(key)}
                onDragEnd={() => { setDragging(null); setDragOver(null); }}
                className={`flex items-center gap-2 px-2.5 py-2 rounded-bento cursor-move transition-all group ${
                  isDragOver ? 'border-2 border-primary bg-surface-highest' :
                  dragging === key ? 'opacity-40' :
                  'border border-transparent hover:border-outline hover:bg-dark-50'
                } ${isHidden ? 'opacity-40' : ''}`}
              >
                <GripVertical size={11} className="text-text-secondary/30 flex-shrink-0" />
                <span className={`flex-1 text-xs font-medium truncate ${isHidden ? 'text-text-secondary/30' : 'text-text-secondary'}`}>
                  {SECTION_LABELS[key]}
                </span>
                <button
                  onClick={() => toggleSection(key)}
                  className={`flex-shrink-0 transition-colors ${isHidden ? 'text-text-secondary/20 hover:text-text-secondary/50' : 'text-primary hover:text-primary'}`}
                >
                  {isHidden ? <ToggleLeft size={16} /> : <ToggleRight size={16} />}
                </button>
              </div>
            );
          })}
        </div>

        <div className="p-3 border-t border-outline space-y-2">
          <button
            onClick={() => { setNewResumeName(`${currentResume.name} (Copy)`); setShowSaveModal(true); }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-surface-highest border border-outline text-text-primary hover:text-primary hover:border-primary/50 text-xs font-bold rounded-bento transition-colors"
          >
            <Copy size={13} />
            Save as New Version
          </button>
          <button
            onClick={handlePrint}
            disabled={isGeneratingPdf}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-surface-lowest text-white text-xs font-bold rounded-bento hover:bg-surface transition-colors disabled:opacity-50"
          >
            {isGeneratingPdf ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}
            {isGeneratingPdf ? 'Generating...' : 'Download PDF'}
          </button>
          <button
            onClick={handleDownloadWord}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-surface-highest border border-outline text-text-primary hover:text-primary hover:border-primary/50 text-xs font-bold rounded-bento transition-colors"
          >
            <FileText size={13} />
            Download Word (.doc)
          </button>
          <p className="text-[10px] text-text-secondary/40 text-center">Export as standardized text PDF</p>
        </div>
      </div>

      {/* Resume canvas */}
      <div className="flex-1 overflow-y-auto bg-surface-highest/50 print:block print:overflow-visible print:bg-surface-high">
        {overflowPx > 0 && (
          <div className="sticky top-0 z-20 mx-auto max-w-[816px] mt-4 px-4 py-2.5 bg-amber-500/15 border border-amber-500/40 text-amber-200 rounded-bento flex items-center gap-2.5 text-xs print:hidden backdrop-blur-sm">
            <AlertTriangle size={15} className="text-amber-400 flex-shrink-0" />
            <span>
              <strong>Exceeds 1 page</strong> (+{overflowPx}px overflow). Toggle off sections or shorten descriptions to fit on a single page.
            </span>
          </div>
        )}
        <div className="py-8 flex justify-center min-h-full print:py-0 print:block print:min-h-0">
          <div ref={printRef} className="print-area relative drop-shadow-xl print:shadow-none print:w-full">
            <HarvardResume profile={profile} sectionOrder={visibleSections} tailoredContent={currentResume.tailoredContent} showSummary={showSummary} />
            {overflowPx > 0 && Array.from({ length: Math.ceil((1056 + overflowPx) / 1056) - 1 }).map((_, idx) => (
              <div
                key={idx}
                className="pointer-events-none absolute left-0 right-0 border-t-2 border-dashed border-red-500/80 flex justify-end print:hidden"
                style={{ top: `${(idx + 1) * 1038}px` }}
              >
                <span className="-mt-3 mr-3 px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-semibold shadow">
                  Page {idx + 2}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Save New Version Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100]">
          <div className="bg-surface-high rounded-bento p-6 w-full max-w-md shadow-bento border border-outline">
            <h3 className="text-sm font-bold text-text-primary mb-4 flex items-center gap-2">
              <Copy size={16} className="text-primary" />
              Save as New Version
            </h3>
            <p className="text-xs text-text-secondary/60 mb-5">
              Save your current section ordering and layout as a brand new resume version.
            </p>
            <Input
              label="New Resume Name"
              value={newResumeName}
              onChange={e => setNewResumeName(e.target.value)}
              placeholder="e.g., Alternate Layout"
              autoFocus
            />
            <div className="flex items-center gap-3 mt-6">
              <Button onClick={handleDuplicate} disabled={!newResumeName.trim()} className="flex-1 justify-center">
                <Save size={14} />
                Save Version
              </Button>
              <Button variant="secondary" onClick={() => setShowSaveModal(false)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
