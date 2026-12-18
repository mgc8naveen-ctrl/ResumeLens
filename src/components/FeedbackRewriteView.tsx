import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Wand2,
} from 'lucide-react';
import type { BulletRefineResponse, ResumeAnalysisResult } from '../types/resume';

interface FeedbackRewriteViewProps {
  analysis: ResumeAnalysisResult;
}

type PriorityFilter = 'All' | 'High' | 'Medium' | 'Low';

export const FeedbackRewriteView: React.FC<FeedbackRewriteViewProps> = ({ analysis }) => {
  const { evaluation } = analysis;
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Interactive Bullet Rewriter state
  const [customBullet, setCustomBullet] = useState('');
  const [customSection, setCustomSection] = useState('Work Experience / Project');
  const [isRefining, setIsRefining] = useState(false);
  const [refineError, setRefineError] = useState<string | null>(null);
  const [refineResult, setRefineResult] = useState<BulletRefineResponse | null>(null);

  const filteredImprovements = evaluation.improvementAreas.filter((item) =>
    priorityFilter === 'All' ? true : item.priority === priorityFilter
  );

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard fallback ignored if blocked by browser permissions
    }
  };

  const handleRefineBullet = async (e: React.FormEvent) => {
    e.preventDefault();
    setRefineError(null);
    if (customBullet.trim().length < 8) {
      setRefineError('Enter a resume bullet point (at least 8 characters) to rewrite.');
      return;
    }

    setIsRefining(true);
    try {
      const res = await fetch('/api/improve-bullet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bullet: customBullet.trim(),
          targetRole: analysis.targetRole,
          section: customSection,
        }),
      });
      const rawText = await res.text();
      let data: Record<string, unknown> | null = null;
      try {
        data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : null;
      } catch {
        data = null;
      }
      if (!data) {
        throw new Error('The rewrite service returned an unexpected response. Please try again.');
      }
      if (!res.ok) {
        const errText = typeof data.error === 'string' ? data.error : 'Could not rewrite bullet.';
        throw new Error(errText);
      }
      setRefineResult(data as unknown as BulletRefineResponse);
    } catch (err: unknown) {
      setRefineError(err instanceof Error ? err.message : 'Unable to generate rewrites.');
    } finally {
      setIsRefining(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-slate-500">
          Actionable Career Feedback · {analysis.targetRole}
        </p>
        <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Resume Strengths, Gaps & Bullet Rewrites
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          Targeted recommendations to increase resume clarity, quantify technical impact, and
          improve suitability for {analysis.targetRole} roles.
        </p>
      </div>

      {/* Strengths & Improvement Areas */}
      <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Strengths */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <h2 className="border-b border-slate-100 pb-3 font-display text-base font-semibold text-slate-900">
            What Works Well
          </h2>
          <ul className="mt-4 divide-y divide-slate-100">
            {evaluation.strengths.map((item, idx) => (
              <li key={idx} className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Priority Improvements */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Priority Improvement Areas
            </h2>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(['All', 'High', 'Medium', 'Low'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setPriorityFilter(level)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    priorityFilter === level
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {filteredImprovements.length > 0 ? (
              filteredImprovements.map((imp, idx) => (
                <div key={idx} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">{imp.section}</span>
                    <span
                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-semibold ${
                        imp.priority === 'High'
                          ? 'bg-red-50 text-red-800'
                          : imp.priority === 'Medium'
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                      {imp.priority} Priority
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-slate-700">{imp.issue}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    <span className="font-semibold text-slate-800">Recommendation:</span>{' '}
                    {imp.recommendation}
                  </p>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-sm text-slate-500">
                No {priorityFilter.toLowerCase()} priority issues flagged.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* AI Suggested Bullet Rewrites from the Uploaded Resume */}
      <section aria-label="Suggested Bullet Rewrites" className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Suggested Bullet Rewrites
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Stronger, outcome-oriented phrasing for bullets detected in your resume. Replace
            bracketed placeholders like [X%] with your real figures.
          </p>
        </div>

        {evaluation.bulletRewrites.length > 0 ? (
          <div className="mt-5 divide-y divide-slate-200">
            {evaluation.bulletRewrites.map((rw, idx) => {
              const copyKey = `rw-${idx}`;
              const isCopied = copiedId === copyKey;
              return (
                <div key={idx} className="py-5 first:pt-0 last:pb-0">
                  <p className="text-xs font-semibold text-slate-500">{rw.section}</p>
                  <div className="mt-2.5 grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                      <span className="text-xs font-semibold text-slate-500">
                        Original from Resume
                      </span>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{rw.original}</p>
                    </div>

                    <div className="rounded-lg border border-blue-200 bg-blue-50/40 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-blue-800">
                          Recommended Rewrite
                        </span>
                        <button
                          type="button"
                          onClick={() => copyText(copyKey, rw.improved)}
                          className="inline-flex items-center gap-1 rounded border border-blue-200 bg-white px-2.5 py-1 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-50 whitespace-nowrap"
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3 w-3" aria-hidden="true" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                      <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-900">
                        {rw.improved}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2.5 text-xs text-slate-600">
                    <span className="font-semibold text-slate-700">Why this works:</span>{' '}
                    {rw.reason}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-500">
            No weak bullets were flagged automatically. Use the Interactive Bullet Rewriter below to
            polish any specific line.
          </p>
        )}
      </section>

      {/* Interactive Bullet Rewriter */}
      <section aria-label="Interactive Bullet Rewriter" className="mt-6 rounded-xl border border-slate-200 bg-white p-6 no-print">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Interactive Bullet & Project Rewriter
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Paste any line from your resume to generate three tailored versions aligned to{' '}
            {analysis.targetRole}.
          </p>
        </div>

        <form onSubmit={handleRefineBullet} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-9">
              <label htmlFor="custom-bullet-input" className="block text-xs font-semibold text-slate-700">
                Original Resume Bullet or Project Description
              </label>
              <input
                id="custom-bullet-input"
                type="text"
                value={customBullet}
                onChange={(e) => setCustomBullet(e.target.value)}
                placeholder="e.g., Built an e-commerce website using React and Node.js for my final year project."
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div className="md:col-span-3">
              <label htmlFor="custom-section-select" className="block text-xs font-semibold text-slate-700">
                Section Context
              </label>
              <select
                id="custom-section-select"
                value={customSection}
                onChange={(e) => setCustomSection(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="Work Experience">Work Experience</option>
                <option value="Internship">Internship</option>
                <option value="Academic / Personal Project">Academic / Personal Project</option>
                <option value="Leadership / Extracurricular">Leadership / Extracurricular</option>
              </select>
            </div>
          </div>

          {refineError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
              <span>{refineError}</span>
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={isRefining}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:bg-blue-400 whitespace-nowrap"
            >
              {isRefining ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  Generating Rewrites...
                </>
              ) : (
                <>
                  <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Rewrite Bullet
                </>
              )}
            </button>
          </div>
        </form>

        {refineResult && (
          <div className="mt-6 border-t border-slate-200 pt-5">
            <p className="text-xs leading-relaxed text-slate-700">
              <span className="font-semibold text-slate-900">Diagnostic Note:</span>{' '}
              {refineResult.critique}
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
              {refineResult.rewrites.map((opt, idx) => {
                const key = `custom-${idx}`;
                const isCopied = copiedId === key;
                return (
                  <div
                    key={idx}
                    className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50 p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-blue-800">{opt.angle}</span>
                        <button
                          type="button"
                          onClick={() => copyText(key, opt.text)}
                          className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-slate-900">{opt.text}</p>
                    </div>
                    <p className="mt-3 border-t border-slate-200 pt-2 text-xs text-slate-500">
                      <span className="font-medium text-slate-700">Metric Tip:</span>{' '}
                      {opt.metricsHint}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
