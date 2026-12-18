import type { ResumeAnalysisResult } from '../types/resume';

export function formatFileSize(bytes: number): string {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function buildMarkdownReport(analysis: ResumeAnalysisResult): string {
  const { candidate, evaluation } = analysis;
  const lines: string[] = [];

  lines.push(`# Resume Analysis Report — ${candidate.name}`);
  lines.push('');
  lines.push(`- **Target Role:** ${analysis.targetRole}`);
  lines.push(`- **Candidate Stage:** ${analysis.candidateStage}`);
  lines.push(`- **Source File:** ${analysis.fileName} (${analysis.fileType})`);
  lines.push(`- **Analyzed:** ${new Date(analysis.analyzedAt).toLocaleString()}`);
  lines.push(`- **Overall Match Score:** ${evaluation.overallMatchScore}/100 (${evaluation.suitabilityVerdict})`);
  lines.push(`- **ATS Readiness Score:** ${evaluation.atsReadinessScore}/100`);
  lines.push('');
  lines.push(`## Verdict Summary`);
  lines.push(evaluation.verdictSummary);
  lines.push('');
  lines.push(`## Category Breakdown`);
  lines.push(`- **${evaluation.subScores.skillsAlignment.label}:** ${evaluation.subScores.skillsAlignment.score}/100 — ${evaluation.subScores.skillsAlignment.rationale}`);
  lines.push(`- **${evaluation.subScores.experienceAndProjects.label}:** ${evaluation.subScores.experienceAndProjects.score}/100 — ${evaluation.subScores.experienceAndProjects.rationale}`);
  lines.push(`- **${evaluation.subScores.educationAndCerts.label}:** ${evaluation.subScores.educationAndCerts.score}/100 — ${evaluation.subScores.educationAndCerts.rationale}`);
  lines.push(`- **${evaluation.subScores.clarityAndImpact.label}:** ${evaluation.subScores.clarityAndImpact.score}/100 — ${evaluation.subScores.clarityAndImpact.rationale}`);
  lines.push('');

  if (analysis.missingRoleSkills.length > 0) {
    lines.push(`## Missing or Underrepresented Role Keywords`);
    for (const item of analysis.missingRoleSkills) {
      lines.push(`- **${item.name}** (${item.importance}): ${item.reason}`);
    }
    lines.push('');
  }

  if (evaluation.strengths.length > 0) {
    lines.push(`## Key Strengths`);
    for (const s of evaluation.strengths) {
      lines.push(`- **${s.title}:** ${s.detail}`);
    }
    lines.push('');
  }

  if (evaluation.improvementAreas.length > 0) {
    lines.push(`## Priority Improvements`);
    for (const imp of evaluation.improvementAreas) {
      lines.push(`- **[${imp.priority}] ${imp.section}:** ${imp.issue} — *Recommendation:* ${imp.recommendation}`);
    }
    lines.push('');
  }

  if (evaluation.bulletRewrites.length > 0) {
    lines.push(`## Suggested Bullet Rewrites`);
    for (const rw of evaluation.bulletRewrites) {
      lines.push(`### ${rw.section}`);
      lines.push(`- **Original:** ${rw.original}`);
      lines.push(`- **Improved:** ${rw.improved}`);
      lines.push(`- **Why:** ${rw.reason}`);
      lines.push('');
    }
  }

  if (evaluation.actionPlan.length > 0) {
    lines.push(`## Next-Step Action Plan`);
    evaluation.actionPlan.forEach((step, idx) => {
      lines.push(`${idx + 1}. **${step.step}** (${step.timeframe}) — ${step.impact}`);
    });
    lines.push('');
  }

  return lines.join('\n');
}

export function downloadMarkdownReport(analysis: ResumeAnalysisResult): void {
  const md = buildMarkdownReport(analysis);
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const slug = (analysis.candidate.name || 'resume')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug || 'resume'}-analysis-report.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
