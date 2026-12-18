import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  Printer,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { ResumeAnalysisResult } from '../types/resume';
import { downloadMarkdownReport, formatFileSize } from '../utils/exportReport';
import type { WorkspaceTab } from './TopBar';

interface OverviewViewProps {
  analysis: ResumeAnalysisResult;
  onSelectTab: (tab: WorkspaceTab) => void;
  onNewAnalysis: () => void;
}

function getVerdictStyle(verdict: ResumeAnalysisResult['evaluation']['suitabilityVerdict']) {
  switch (verdict) {
    case 'Strong Fit':
      return {
        text: 'text-emerald-800',
        bg: 'bg-emerald-50 border-emerald-200',
        bar: 'bg-emerald-600',
        Icon: CheckCircle2,
      };
    case 'Moderate Fit':
      return {
        text: 'text-blue-800',
        bg: 'bg-blue-50 border-blue-200',
        bar: 'bg-blue-600',
        Icon: ShieldCheck,
      };
    case 'Developing Fit':
      return {
        text: 'text-amber-800',
        bg: 'bg-amber-50 border-amber-200',
        bar: 'bg-amber-600',
        Icon: AlertTriangle,
      };
    default:
      return {
        text: 'text-red-800',
        bg: 'bg-red-50 border-red-200',
        bar: 'bg-red-600',
        Icon: XCircle,
      };
  }
}

function getScoreBarColor(score: number): string {
  if (score >= 78) return 'bg-emerald-600';
  if (score >= 58) return 'bg-blue-600';
  if (score >= 40) return 'bg-amber-500';
  return 'bg-red-600';
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  analysis,
  onSelectTab,
  onNewAnalysis,
}) => {
  const { candidate, evaluation, technicalSkills, missingRoleSkills } = analysis;
  const verdictStyle = getVerdictStyle(evaluation.suitabilityVerdict);
  const VerdictIcon = verdictStyle.Icon;

  const matchedSkills = technicalSkills.flatMap((cat) =>
    cat.skills.filter((s) => s.status === 'matched').map((s) => ({ ...s, category: cat.category }))
  );

  const subScoreList = [
    evaluation.subScores.skillsAlignment,
    evaluation.subScores.experienceAndProjects,
    evaluation.subScores.educationAndCerts,
    evaluation.subScores.clarityAndImpact,
  ];

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Contextual Analysis Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{analysis.fileName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{analysis.fileType}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{formatFileSize(analysis.fileSizeBytes)}</span>
            <span aria-hidden="true">·</span>
            <span>{analysis.candidateStage}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {new Date(analysis.analyzedAt).toLocaleDateString()}
            </span>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {candidate.name || 'Candidate Evaluation'} — {analysis.targetRole}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 no-print">
          <button
            type="button"
            onClick={() => downloadMarkdownReport(analysis)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export Report
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            Print PDF
          </button>
          <button
            type="button"
            onClick={onNewAnalysis}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            Analyze Another
          </button>
        </div>
      </div>

      {/* Primary Score & Sub-Scores Row */}
      <section aria-label="Role Match Scores" className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Overall Score Card */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-slate-500">
                Target Role Suitability
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${verdictStyle.bg} ${verdictStyle.text}`}
              >
                <VerdictIcon className="h-3.5 w-3.5" aria-hidden="true" />
                {evaluation.suitabilityVerdict}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-6 border-b border-slate-100 pb-5">
              <div>
                <p className="text-xs text-slate-500">Role Match Score</p>
                <p className="mt-1 font-mono text-4xl font-semibold tracking-tight text-slate-900 tabular-nums">
                  {evaluation.overallMatchScore}
                  <span className="text-lg font-normal text-slate-400">/100</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">ATS Readiness</p>
                <p className="mt-1 font-mono text-4xl font-semibold tracking-tight text-slate-900 tabular-nums">
                  {evaluation.atsReadinessScore}
                  <span className="text-lg font-normal text-slate-400">/100</span>
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-700">
              {evaluation.verdictSummary}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4 no-print">
            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
            >
              Inspect Extracted Profile
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span aria-hidden="true" className="text-slate-300">
              |
            </span>
            <button
              type="button"
              onClick={() => onSelectTab('feedback')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
            >
              View Feedback & Bullet Rewrites
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 4 Calibrated Sub-Scores */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Evaluation Breakdown
          </h2>
          <div className="mt-4 divide-y divide-slate-100">
            {subScoreList.map((sub) => (
              <div key={sub.label} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm font-semibold text-slate-900">{sub.label}</span>
                  <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {sub.score}/100
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-sm bg-slate-100">
                  <div
                    className={`h-full transition-all duration-300 ${getScoreBarColor(sub.score)}`}
                    style={{ width: `${sub.score}%` }}
                  />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{sub.rationale}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Skill Match vs Missing Keywords */}
      <section aria-label="Skill Alignment" className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Matched Role Skills */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Matched Role Skills
            </h2>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {matchedSkills.length} aligned
            </span>
          </div>

          {matchedSkills.length > 0 ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs text-slate-500">
                    <th className="pb-2 font-medium">Skill</th>
                    <th className="pb-2 font-medium">Category</th>
                    <th className="pb-2 font-medium">Evidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {matchedSkills.slice(0, 10).map((skill, idx) => (
                    <tr key={`${skill.name}-${idx}`}>
                      <td className="py-2.5 pr-3 font-medium text-slate-900 whitespace-nowrap">
                        {skill.name}
                      </td>
                      <td className="py-2.5 pr-3 text-xs text-slate-500 whitespace-nowrap">
                        {skill.category}
                      </td>
                      <td className="py-2.5 text-xs text-slate-600">{skill.context}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {matchedSkills.length > 10 && (
                <button
                  type="button"
                  onClick={() => onSelectTab('profile')}
                  className="mt-3 text-xs font-semibold text-blue-700 hover:underline"
                >
                  View all {matchedSkills.length} matched skills in Extracted Profile
                </button>
              )}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">
              No direct keyword matches were detected for {analysis.targetRole}. Check Missing
              Skills or inspect the full Extracted Profile.
            </p>
          )}
        </div>

        {/* Missing / Gap Keywords */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Missing or Underrepresented Keywords
            </h2>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {missingRoleSkills.length} gaps identified
            </span>
          </div>

          {missingRoleSkills.length > 0 ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs text-slate-500">
                    <th className="pb-2 font-medium">Keyword / Skill</th>
                    <th className="pb-2 font-medium">Priority</th>
                    <th className="pb-2 font-medium">Why It Matters</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {missingRoleSkills.map((gap, idx) => (
                    <tr key={`${gap.name}-${idx}`}>
                      <td className="py-2.5 pr-3 font-medium text-slate-900 whitespace-nowrap">
                        {gap.name}
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-semibold ${
                            gap.importance === 'Essential'
                              ? 'bg-red-50 text-red-800'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {gap.importance}
                        </span>
                      </td>
                      <td className="py-2.5 text-xs text-slate-600">{gap.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-4 text-sm text-emerald-700">
              Strong keyword coverage — no critical skill gaps detected for this target role.
            </p>
          )}
        </div>
      </section>

      {/* ATS Checklist & Action Plan */}
      <section aria-label="ATS and Action Plan" className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* ATS Checklist */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="border-b border-slate-100 pb-3 font-display text-base font-semibold text-slate-900">
            ATS & Structural Readiness Checklist
          </h2>
          <ul className="mt-4 divide-y divide-slate-100">
            {evaluation.atsChecklist.map((item, idx) => (
              <li key={idx} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                {item.passed ? (
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                    aria-hidden="true"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-slate-900">{item.check}</span>
                    <span
                      className={`text-xs font-semibold whitespace-nowrap ${
                        item.passed ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {item.passed ? 'Passed' : 'Improve'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.note}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Next-Step Action Plan */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="border-b border-slate-100 pb-3 font-display text-base font-semibold text-slate-900">
            Recommended Action Plan
          </h2>
          <ol className="mt-4 divide-y divide-slate-100">
            {evaluation.actionPlan.map((step, idx) => (
              <li key={idx} className="flex items-start gap-3.5 py-3.5 first:pt-0 last:pb-0">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 font-mono text-xs font-semibold text-slate-700 tabular-nums">
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">{step.step}</p>
                    <span className="font-mono text-xs text-slate-500">{step.timeframe}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{step.impact}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
};
