import React from 'react';
import { ArrowUpRight, FileText, Trash2 } from 'lucide-react';
import type { ResumeAnalysisResult } from '../types/resume';
import { formatFileSize } from '../utils/exportReport';

interface HistoryViewProps {
  history: ResumeAnalysisResult[];
  activeAnalysisId: string | null;
  onSelectAnalysis: (analysis: ResumeAnalysisResult) => void;
  onDeleteAnalysis: (id: string) => void;
  onClearHistory: () => void;
  onNewAnalysis: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  history,
  activeAnalysisId,
  onSelectAnalysis,
  onDeleteAnalysis,
  onClearHistory,
  onNewAnalysis,
}) => {
  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Local Browser Workspace · Saved Evaluations
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Analysis History
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Compare resume iterations and scores across different target roles. Saved locally in
            your browser.
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear All History
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500">
            <FileText className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-lg font-semibold text-slate-900">
            No saved resume analyses yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
            Upload a PDF or DOCX resume and run an evaluation to save and compare results here.
          </p>
          <button
            type="button"
            onClick={onNewAnalysis}
            className="mt-6 rounded-lg bg-blue-700 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap"
          >
            Analyze First Resume
          </button>
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                  <th className="px-5 py-3 font-semibold">Candidate & File</th>
                  <th className="px-4 py-3 font-semibold">Target Role</th>
                  <th className="px-4 py-3 font-semibold">Verdict</th>
                  <th className="px-4 py-3 text-right font-semibold">Match</th>
                  <th className="px-4 py-3 text-right font-semibold">ATS</th>
                  <th className="px-4 py-3 font-semibold">Analyzed</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((item) => {
                  const isCurrent = item.id === activeAnalysisId;
                  return (
                    <tr
                      key={item.id}
                      className={isCurrent ? 'bg-blue-50/40' : 'hover:bg-slate-50/70'}
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{item.candidate.name}</p>
                        <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums">
                          {item.fileName} · {item.fileType} · {formatFileSize(item.fileSizeBytes)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-800">{item.targetRole}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{item.candidateStage}</p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="text-xs font-semibold text-slate-700">
                          {item.evaluation.suitabilityVerdict}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-semibold text-slate-900 tabular-nums">
                        {item.evaluation.overallMatchScore}/100
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-slate-700 tabular-nums">
                        {item.evaluation.atsReadinessScore}/100
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {new Date(item.analyzedAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectAnalysis(item)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                          >
                            {isCurrent ? 'Viewing' : 'Open'}
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteAnalysis(item.id)}
                            aria-label={`Delete analysis for ${item.candidate.name}`}
                            className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-400 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
