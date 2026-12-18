import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  FileCheck2,
  FileText,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import { CANDIDATE_STAGES, ROLE_PRESETS, SAMPLE_RESUMES } from '../data/rolePresets';
import type { CandidateStage, ResumeAnalysisResult } from '../types/resume';
import { formatFileSize } from '../utils/exportReport';

interface UploadWorkspaceProps {
  onAnalysisComplete: (result: ResumeAnalysisResult) => void;
}

export const UploadWorkspace: React.FC<UploadWorkspaceProps> = ({ onAnalysisComplete }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [inputMode, setInputMode] = useState<'file' | 'text'>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);

  const [targetRole, setTargetRole] = useState<string>('Full-Stack Developer');
  const [candidateStage, setCandidateStage] = useState<CandidateStage>('Fresher / New Graduate');
  const [jobDescription, setJobDescription] = useState<string>('');

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingStage, setLoadingStage] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const validateAndSetFile = (file: File | null) => {
    setErrorMsg(null);
    if (!file) return;

    const lower = file.name.toLowerCase();
    const validExt = lower.endsWith('.pdf') || lower.endsWith('.docx') || lower.endsWith('.txt');
    if (!validExt) {
      setErrorMsg('Unsupported file format. Please upload a PDF (.pdf) or Word (.docx) resume.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('File exceeds the 10 MB size limit. Please upload a smaller resume.');
      return;
    }
    setSelectedFile(file);
    setInputMode('file');
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0] ?? null;
    validateAndSetFile(file);
  };

  const handleLoadSample = (sampleId: string) => {
    const sample = SAMPLE_RESUMES.find((s) => s.id === sampleId);
    if (!sample) return;
    setErrorMsg(null);
    setSelectedFile(null);
    setInputMode('text');
    setResumeText(sample.text);
    setTargetRole(sample.targetRole);
    setCandidateStage(sample.candidateStage);
    const preset = ROLE_PRESETS.find((r) => r.title === sample.targetRole);
    if (preset) {
      setJobDescription(preset.sampleDescription);
    }
  };

  const handleSelectPresetRole = (roleTitle: string) => {
    setTargetRole(roleTitle);
    const preset = ROLE_PRESETS.find((r) => r.title === roleTitle);
    if (preset && !jobDescription.trim()) {
      setJobDescription(preset.sampleDescription);
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!targetRole.trim()) {
      setErrorMsg('Please enter a target job role before running the analysis.');
      return;
    }

    if (inputMode === 'file' && !selectedFile) {
      setErrorMsg('Please upload a PDF or DOCX resume file, or switch to Paste Text.');
      return;
    }

    if (inputMode === 'text' && resumeText.trim().length < 40) {
      setErrorMsg('Please paste your full resume text (at least 40 characters) or upload a PDF/DOCX file.');
      return;
    }

    setIsAnalyzing(true);
    setLoadingStage(
      inputMode === 'file'
        ? 'Parsing document structure and extracting qualifications...'
        : 'Analyzing resume content and evaluating role fit...'
    );

    const stageTimer = window.setTimeout(() => {
      setLoadingStage('Scoring role alignment, skill gaps, and bullet impact...');
    }, 3200);

    try {
      // Warm/verify backend readiness before sending file payload
      await fetch('/api/health', { cache: 'no-store' }).catch(() => null);

      const executeAnalyzeRequest = async () => {
        if (inputMode === 'file' && selectedFile) {
          const formData = new FormData();
          formData.append('targetRole', targetRole.trim());
          formData.append('candidateStage', candidateStage);
          formData.append('jobDescription', jobDescription.trim());
          formData.append('resume', selectedFile);
          return fetch('/api/analyze', {
            method: 'POST',
            body: formData,
            credentials: 'same-origin',
          });
        }
        return fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({
            targetRole: targetRole.trim(),
            candidateStage,
            jobDescription: jobDescription.trim(),
            resumeText: resumeText.trim(),
          }),
        });
      };

      const parseResponse = async (res: Response) => {
        const rawText = await res.text();
        let data: Record<string, unknown> | null = null;
        try {
          data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : null;
        } catch {
          data = null;
        }
        return { rawText, data };
      };

      let response = await executeAnalyzeRequest();
      let { rawText, data } = await parseResponse(response);

      // Retry up to 2 times if a proxy/cold-start page or 502/503/504 was returned
      for (let retry = 0; retry < 2 && !data && (response.status >= 500 || response.status === 404 || response.status === 200); retry++) {
        await new Promise((resolve) => window.setTimeout(resolve, 1800));
        response = await executeAnalyzeRequest();
        const nextParsed = await parseResponse(response);
        rawText = nextParsed.rawText;
        data = nextParsed.data;
      }

      if (!data) {
        if (response.status === 413) {
          throw new Error('The uploaded resume file is too large for the request proxy. Please upload a PDF or DOCX under 4 MB.');
        }
        const preview = rawText.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
        throw new Error(
          `Analysis request received a non-JSON response (HTTP ${response.status}${preview ? `: "${preview}"` : ''}). Please retry in a few seconds.`
        );
      }

      if (!response.ok) {
        const errText = typeof data.error === 'string' ? data.error : 'Analysis failed. Please try again.';
        throw new Error(errText);
      }

      onAnalysisComplete(data as unknown as ResumeAnalysisResult);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to complete resume analysis.';
      setErrorMsg(message);
    } finally {
      window.clearTimeout(stageTimer);
      setIsAnalyzing(false);
      setLoadingStage('');
    }
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Editorial Intro Header */}
      <div className="mb-8 max-w-3xl">
        <p className="text-xs font-medium text-slate-500">
          PDF & DOCX Resume Intelligence · Role Fit Evaluation
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
          Evaluate how well your resume matches your target job role.
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Upload a PDF or Word (.docx) resume to extract education, technical skills, experience,
          projects, and certifications, then receive calibrated feedback tailored to students,
          freshers, and experienced candidates.
        </p>
      </div>

      {/* Main Two-Column Evaluation Form */}
      <form
        onSubmit={handleAnalyze}
        className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start"
      >
        {/* Left Column: Resume Document Input */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                01. Resume Document
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Upload a PDF or DOCX file (up to 10 MB), or paste plain text.
              </p>
            </div>

            {/* Interactive Input Mode Tabs */}
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setInputMode('file');
                  setErrorMsg(null);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  inputMode === 'file'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Upload PDF / DOCX
              </button>
              <button
                type="button"
                onClick={() => {
                  setInputMode('text');
                  setErrorMsg(null);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  inputMode === 'text'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Paste Text
              </button>
            </div>
          </div>

          {inputMode === 'file' ? (
            <div className="mt-5">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="sr-only"
                onChange={(e) => validateAndSetFile(e.target.files?.[0] ?? null)}
              />

              {!selectedFile ? (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`flex min-h-[260px] cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    isDragging
                      ? 'border-blue-600 bg-blue-50/60'
                      : 'border-slate-300 bg-slate-50/60 hover:border-slate-400 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700">
                    <Upload className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="mt-4 text-sm font-semibold text-slate-900">
                    Drop your resume here, or click to browse
                  </p>
                  <p className="mt-1.5 text-xs text-slate-500">
                    Supports PDF (.pdf) and Microsoft Word (.docx) up to 10 MB
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                    className="mt-5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
                  >
                    Select File
                  </button>
                </div>
              ) : (
                <div className="flex min-h-[260px] flex-col justify-between rounded-lg border border-slate-200 bg-slate-50 p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700">
                        <FileCheck2 className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900 break-all">
                          {selectedFile.name}
                        </p>
                        <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
                          {selectedFile.name.toLowerCase().endsWith('.pdf') ? 'PDF' : 'DOCX'} ·{' '}
                          {formatFileSize(selectedFile.size)} · Ready for extraction
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 whitespace-nowrap shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  </div>

                  <div className="mt-6 border-t border-slate-200 pt-4">
                    <p className="text-xs leading-relaxed text-slate-600">
                      Your document will be parsed on the server to extract educational qualifications,
                      technical skills, work experience, projects, and certifications before
                      evaluating alignment with your selected target role.
                    </p>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-3 text-xs font-semibold text-blue-700 hover:text-blue-800 hover:underline"
                    >
                      Choose a different file
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-5">
              <label htmlFor="resume-text-area" className="sr-only">
                Paste Resume Text
              </label>
              <textarea
                id="resume-text-area"
                rows={11}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your resume content here (Education, Skills, Experience, Projects, Certifications)..."
                className="w-full rounded-lg border border-slate-300 bg-white p-4 font-sans text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
              <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                <span className="font-mono tabular-nums">{resumeText.length} characters</span>
                {resumeText && (
                  <button
                    type="button"
                    onClick={() => setResumeText('')}
                    className="font-medium text-slate-600 hover:text-slate-900"
                  >
                    Clear text
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Quick Sample Loader */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <span className="text-xs font-medium text-slate-500">
              Need an example to test?
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {SAMPLE_RESUMES.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => handleLoadSample(sample.id)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 whitespace-nowrap shrink-0"
                >
                  <FileText className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  {sample.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Target Role & Stage */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              02. Target Role & Calibration
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Specify the role and career stage so feedback matches real hiring expectations.
            </p>
          </div>

          <div className="mt-5 space-y-5">
            {/* Candidate Stage */}
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Candidate Career Stage
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {CANDIDATE_STAGES.map((stage) => {
                  const active = candidateStage === stage;
                  return (
                    <button
                      key={stage}
                      type="button"
                      onClick={() => setCandidateStage(stage)}
                      className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors whitespace-nowrap truncate ${
                        active
                          ? 'border-blue-700 bg-blue-50 text-blue-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {stage}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Target Role Input */}
            <div>
              <label htmlFor="target-role-input" className="block text-xs font-semibold text-slate-700">
                Target Job Role
              </label>
              <input
                id="target-role-input"
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g., Frontend Engineer, Data Analyst, Product Manager"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {ROLE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPresetRole(preset.title)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      targetRole.toLowerCase() === preset.title.toLowerCase()
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {preset.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Job Description */}
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="job-desc-input" className="block text-xs font-semibold text-slate-700">
                  Job Description <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                {jobDescription && (
                  <button
                    type="button"
                    onClick={() => setJobDescription('')}
                    className="text-xs font-medium text-slate-500 hover:text-slate-800"
                  >
                    Clear
                  </button>
                )}
              </div>
              <textarea
                id="job-desc-input"
                rows={4}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste key responsibilities or requirements from a job posting for precise keyword matching..."
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                <p className="leading-relaxed">{errorMsg}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isAnalyzing}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-blue-400 whitespace-nowrap"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Analyzing Resume...
                </>
              ) : (
                <>
                  Run Resume Analysis
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>

            {isAnalyzing && loadingStage && (
              <p className="text-center text-xs text-slate-500">{loadingStage}</p>
            )}
          </div>
        </div>
      </form>

      {/* What the Analyzer Evaluates — Clean 4-column Architectural Strip */}
      <section aria-label="Evaluation Capabilities" className="mt-10 border-t border-slate-200 pt-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900">
              01. Structured Extraction
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Parses PDF and DOCX resumes into clean sections covering education, skills,
              experience, projects, and certifications.
            </p>
          </div>
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900">
              02. Role & ATS Scoring
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Calculates overall job fit and ATS readiness across four transparent sub-scores
              calibrated to your career stage.
            </p>
          </div>
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900">
              03. Skill Gap Detection
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Separates matched keywords from essential missing technical skills required by your
              target role or job description.
            </p>
          </div>
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900">
              04. Impact Bullet Rewrites
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Identifies vague responsibilities and rewrites them into action-oriented,
              quantifiable achievements ready to paste back in.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
