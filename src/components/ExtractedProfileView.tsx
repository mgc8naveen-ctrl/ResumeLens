import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  Briefcase,
  CheckCircle2,
  FolderGit2,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Search,
  UserCheck,
} from 'lucide-react';
import type { ResumeAnalysisResult } from '../types/resume';

interface ExtractedProfileViewProps {
  analysis: ResumeAnalysisResult;
}

type SkillFilter = 'all' | 'matched' | 'bonus' | 'missing';

export const ExtractedProfileView: React.FC<ExtractedProfileViewProps> = ({ analysis }) => {
  const [skillFilter, setSkillFilter] = useState<SkillFilter>('all');
  const [skillQuery, setSkillQuery] = useState('');

  const { candidate, education, technicalSkills, missingRoleSkills, workExperience, projects, certifications } =
    analysis;

  const flattenedSkills = technicalSkills.flatMap((group) =>
    group.skills.map((skill) => ({
      ...skill,
      category: group.category,
    }))
  );

  const normalizedQuery = skillQuery.trim().toLowerCase();

  const filteredExtractedSkills = flattenedSkills.filter((skill) => {
    if (skillFilter === 'missing') return false;
    if (skillFilter === 'matched' && skill.status !== 'matched') return false;
    if (skillFilter === 'bonus' && skill.status !== 'bonus') return false;
    if (
      normalizedQuery &&
      !skill.name.toLowerCase().includes(normalizedQuery) &&
      !skill.category.toLowerCase().includes(normalizedQuery)
    ) {
      return false;
    }
    return true;
  });

  const filteredMissingSkills =
    skillFilter === 'all' || skillFilter === 'missing'
      ? missingRoleSkills.filter((gap) =>
          normalizedQuery ? gap.name.toLowerCase().includes(normalizedQuery) : true
        )
      : [];

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-slate-500">
          Structured Resume Extraction · {analysis.fileName}
        </p>
        <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Extracted Qualifications & Experience
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          All fields below were parsed directly from the uploaded resume without fabrication. Verify
          that dates, skills, and project details match how an Applicant Tracking System reads your
          file.
        </p>
      </div>

      {/* Candidate Identity & Contact Strip */}
      <section aria-label="Candidate Profile" className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                <UserCheck className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                Detected Level: {candidate.detectedLevel}
              </span>
              <span aria-hidden="true">·</span>
              <span>Target: {analysis.targetRole}</span>
            </div>
            <h2 className="mt-2 font-display text-xl font-bold text-slate-900">{candidate.name}</h2>
            {candidate.headline && (
              <p className="mt-0.5 text-sm font-medium text-slate-700">{candidate.headline}</p>
            )}
            {candidate.summary && (
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{candidate.summary}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2.5 text-xs text-slate-700 sm:min-w-[260px]">
            <div className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              <span className="truncate">{candidate.email || 'Not listed'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              <span className="font-mono tabular-nums">{candidate.phone || 'Not listed'}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              <span>{candidate.location || 'Not listed'}</span>
            </div>
            {candidate.links.length > 0 && (
              <div className="mt-1 border-t border-slate-100 pt-2">
                <p className="font-medium text-slate-500">Extracted Links</p>
                <ul className="mt-1 space-y-1">
                  {candidate.links.map((link, idx) => (
                    <li key={idx} className="truncate font-mono text-xs text-blue-700">
                      {link}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Technical Skills Table with Filter Tabs & Search */}
      <section aria-label="Technical Skills" className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Technical Skills Inventory
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {flattenedSkills.length} skills extracted · {missingRoleSkills.length} role gaps flagged
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={skillQuery}
                onChange={(e) => setSkillQuery(e.target.value)}
                placeholder="Filter skills..."
                aria-label="Filter skills"
                className="w-44 rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'matched', label: 'Matched' },
                  { id: 'bonus', label: 'Bonus' },
                  { id: 'missing', label: 'Missing' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSkillFilter(tab.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    skillFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-2.5 pr-4 font-semibold">Skill / Keyword</th>
                <th className="py-2.5 pr-4 font-semibold">Category</th>
                <th className="py-2.5 pr-4 font-semibold">Role Alignment</th>
                <th className="py-2.5 font-semibold">Context / Recommendation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredExtractedSkills.map((skill, idx) => (
                <tr key={`ext-${skill.name}-${idx}`} className="hover:bg-slate-50/70">
                  <td className="py-2.5 pr-4 font-medium text-slate-900 whitespace-nowrap">
                    {skill.name}
                  </td>
                  <td className="py-2.5 pr-4 text-xs text-slate-600 whitespace-nowrap">
                    {skill.category}
                  </td>
                  <td className="py-2.5 pr-4 whitespace-nowrap">
                    {skill.status === 'matched' ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Matched
                      </span>
                    ) : skill.status === 'bonus' ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                        Complementary
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-slate-500">General</span>
                    )}
                  </td>
                  <td className="py-2.5 text-xs text-slate-600">{skill.context}</td>
                </tr>
              ))}

              {filteredMissingSkills.map((gap, idx) => (
                <tr key={`gap-${gap.name}-${idx}`} className="bg-amber-50/30 hover:bg-amber-50/50">
                  <td className="py-2.5 pr-4 font-medium text-slate-900 whitespace-nowrap">
                    {gap.name}
                  </td>
                  <td className="py-2.5 pr-4 text-xs text-slate-500 whitespace-nowrap">
                    Role Requirement
                  </td>
                  <td className="py-2.5 pr-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        gap.importance === 'Essential' ? 'text-red-700' : 'text-amber-700'
                      }`}
                    >
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      Missing ({gap.importance})
                    </span>
                  </td>
                  <td className="py-2.5 text-xs text-slate-600">{gap.reason}</td>
                </tr>
              ))}

              {filteredExtractedSkills.length === 0 && filteredMissingSkills.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-sm text-slate-500">
                    No skills match your current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Education & Certifications */}
      <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Education */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <GraduationCap className="h-4 w-4 text-slate-600" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              Educational Qualifications
            </h2>
          </div>

          {education.length > 0 ? (
            <div className="mt-4 divide-y divide-slate-100">
              {education.map((edu, idx) => (
                <div key={idx} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">
                      {edu.degree}
                      {edu.field ? ` — ${edu.field}` : ''}
                    </h3>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {edu.graduationYear}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-700">
                    {edu.institution}
                    {edu.gpaOrGrade && edu.gpaOrGrade !== 'Not listed' ? ` · ${edu.gpaOrGrade}` : ''}
                  </p>
                  {edu.highlights && edu.highlights !== 'Not listed' && (
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {edu.highlights}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">
              No formal educational qualifications were detected in this document.
            </p>
          )}
        </div>

        {/* Certifications */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Award className="h-4 w-4 text-slate-600" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900">Certifications</h2>
          </div>

          {certifications.length > 0 ? (
            <div className="mt-4 divide-y divide-slate-100">
              {certifications.map((cert, idx) => (
                <div key={idx} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">{cert.name}</p>
                    <span
                      className={`shrink-0 text-xs font-semibold ${
                        cert.relevance === 'High'
                          ? 'text-emerald-700'
                          : cert.relevance === 'Moderate'
                            ? 'text-blue-700'
                            : 'text-slate-500'
                      }`}
                    >
                      {cert.relevance} Fit
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {cert.issuer}
                    {cert.year && cert.year !== 'Not listed' ? ` · ${cert.year}` : ''}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">
              No certifications listed. Adding a verified domain credential can strengthen
              entry-level applications.
            </p>
          )}
        </div>
      </section>

      {/* Work Experience & Projects */}
      <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Work Experience */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Briefcase className="h-4 w-4 text-slate-600" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900">Work Experience</h2>
          </div>

          {workExperience.length > 0 ? (
            <div className="mt-4 divide-y divide-slate-100">
              {workExperience.map((exp, idx) => (
                <div key={idx} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">
                      {exp.role} · {exp.company}
                    </h3>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {exp.duration}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                    {exp.location && exp.location !== 'Not listed' && (
                      <>
                        <span className="text-slate-500">{exp.location}</span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                      </>
                    )}
                    <span
                      className={`font-semibold ${
                        exp.impactAssessment === 'Quantified & Strong'
                          ? 'text-emerald-700'
                          : exp.impactAssessment === 'Needs Metrics'
                            ? 'text-amber-700'
                            : 'text-red-700'
                      }`}
                    >
                      {exp.impactAssessment}
                    </span>
                  </div>
                  <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700">
                    {exp.highlights.map((bullet, bIdx) => (
                      <li key={bIdx}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">
              No formal work or internship experience detected. For students and freshers, academic
              and personal projects below carry the primary signal.
            </p>
          )}
        </div>

        {/* Projects */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <FolderGit2 className="h-4 w-4 text-slate-600" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900">Projects</h2>
          </div>

          {projects.length > 0 ? (
            <div className="mt-4 divide-y divide-slate-100">
              {projects.map((proj, idx) => (
                <div key={idx} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">{proj.title}</h3>
                    {proj.duration && proj.duration !== 'Not listed' && (
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        {proj.duration}
                      </span>
                    )}
                  </div>
                  {proj.techStack.length > 0 && (
                    <p className="mt-1 font-mono text-xs text-blue-700">
                      {proj.techStack.join(' · ')}
                    </p>
                  )}
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">{proj.description}</p>
                  {proj.impactNote && (
                    <p className="mt-1.5 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">Evaluation Note:</span>{' '}
                      {proj.impactNote}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">
              No projects section detected. Adding 2–3 role-relevant projects with clear outcomes
              can significantly boost shortlist rates.
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
