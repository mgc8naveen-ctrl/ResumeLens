import { useEffect, useState } from 'react';
import { TopBar, type WorkspaceTab } from './components/TopBar';
import { UploadWorkspace } from './components/UploadWorkspace';
import { OverviewView } from './components/OverviewView';
import { ExtractedProfileView } from './components/ExtractedProfileView';
import { FeedbackRewriteView } from './components/FeedbackRewriteView';
import { HistoryView } from './components/HistoryView';
import type { ResumeAnalysisResult } from './types/resume';

const STORAGE_KEY = 'resumelens_history_v1';
const MAX_HISTORY_ITEMS = 12;

function loadHistoryFromStorage(): ResumeAnalysisResult[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [history, setHistory] = useState<ResumeAnalysisResult[]>(() => loadHistoryFromStorage());
  const [activeAnalysis, setActiveAnalysis] = useState<ResumeAnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('analyzer');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [history]);

  const handleAnalysisComplete = (result: ResumeAnalysisResult) => {
    setActiveAnalysis(result);
    setHistory((prev) => [result, ...prev.filter((item) => item.id !== result.id)].slice(0, MAX_HISTORY_ITEMS));
    setActiveTab('analyzer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNewAnalysis = () => {
    setActiveAnalysis(null);
    setActiveTab('analyzer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectHistoryItem = (item: ResumeAnalysisResult) => {
    setActiveAnalysis(item);
    setActiveTab('analyzer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    if (activeAnalysis?.id === id) {
      setActiveAnalysis(null);
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    setActiveAnalysis(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        hasActiveAnalysis={Boolean(activeAnalysis)}
        historyCount={history.length}
        onNewAnalysis={handleNewAnalysis}
      />

      <main className="flex-1">
        {activeTab === 'history' ? (
          <HistoryView
            history={history}
            activeAnalysisId={activeAnalysis?.id ?? null}
            onSelectAnalysis={handleSelectHistoryItem}
            onDeleteAnalysis={handleDeleteHistoryItem}
            onClearHistory={handleClearHistory}
            onNewAnalysis={handleNewAnalysis}
          />
        ) : !activeAnalysis ? (
          <UploadWorkspace onAnalysisComplete={handleAnalysisComplete} />
        ) : activeTab === 'profile' ? (
          <ExtractedProfileView analysis={activeAnalysis} />
        ) : activeTab === 'feedback' ? (
          <FeedbackRewriteView analysis={activeAnalysis} />
        ) : (
          <OverviewView
            analysis={activeAnalysis}
            onSelectTab={setActiveTab}
            onNewAnalysis={handleNewAnalysis}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 no-print">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:px-6 lg:px-8">
          <span>ResumeLens — Intelligent Resume & Role Suitability Analyzer</span>
          <span>Supports PDF (.pdf) and Word (.docx) formats · Evaluations saved locally</span>
        </div>
      </footer>
    </div>
  );
}
