export type CandidateStage =
  | 'Student / Intern'
  | 'Fresher / New Graduate'
  | 'Early Career (1-3 yrs)'
  | 'Experienced (3+ yrs)';

export interface ExtractedSkill {
  name: string;
  status: 'matched' | 'bonus' | 'general';
  context: string;
}

export interface SkillCategory {
  category: string;
  skills: ExtractedSkill[];
}

export interface MissingSkill {
  name: string;
  importance: 'Essential' | 'Recommended';
  reason: string;
}

export interface EducationEntry {
  degree: string;
  field: string;
  institution: string;
  graduationYear: string;
  gpaOrGrade: string;
  highlights: string;
}

export interface WorkExperienceEntry {
  role: string;
  company: string;
  duration: string;
  location: string;
  highlights: string[];
  impactAssessment: 'Quantified & Strong' | 'Needs Metrics' | 'Too Vague';
}

export interface ProjectEntry {
  title: string;
  techStack: string[];
  duration: string;
  description: string;
  impactNote: string;
}

export interface CertificationEntry {
  name: string;
  issuer: string;
  year: string;
  relevance: 'High' | 'Moderate' | 'General';
}

export interface SubScoreItem {
  label: string;
  score: number;
  rationale: string;
}

export interface ImprovementItem {
  section: string;
  priority: 'High' | 'Medium' | 'Low';
  issue: string;
  recommendation: string;
}

export interface BulletRewrite {
  section: string;
  original: string;
  improved: string;
  reason: string;
}

export interface ActionStep {
  step: string;
  timeframe: string;
  impact: string;
}

export interface AtsCheckItem {
  check: string;
  passed: boolean;
  note: string;
}

export interface ResumeAnalysisResult {
  id: string;
  analyzedAt: string;
  fileName: string;
  fileType: 'PDF' | 'DOCX' | 'TEXT';
  fileSizeBytes: number;
  targetRole: string;
  candidateStage: CandidateStage;
  hasCustomJobDescription: boolean;
  candidate: {
    name: string;
    email: string;
    phone: string;
    location: string;
    links: string[];
    headline: string;
    detectedLevel: string;
    summary: string;
  };
  education: EducationEntry[];
  technicalSkills: SkillCategory[];
  missingRoleSkills: MissingSkill[];
  workExperience: WorkExperienceEntry[];
  projects: ProjectEntry[];
  certifications: CertificationEntry[];
  evaluation: {
    overallMatchScore: number;
    atsReadinessScore: number;
    suitabilityVerdict: 'Strong Fit' | 'Moderate Fit' | 'Developing Fit' | 'Needs Tailoring';
    verdictSummary: string;
    subScores: {
      skillsAlignment: SubScoreItem;
      experienceAndProjects: SubScoreItem;
      educationAndCerts: SubScoreItem;
      clarityAndImpact: SubScoreItem;
    };
    strengths: Array<{ title: string; detail: string }>;
    improvementAreas: ImprovementItem[];
    bulletRewrites: BulletRewrite[];
    actionPlan: ActionStep[];
    atsChecklist: AtsCheckItem[];
  };
}

export interface BulletRefineResponse {
  rewrites: Array<{
    angle: string;
    text: string;
    metricsHint: string;
  }>;
  critique: string;
}

export interface RolePreset {
  id: string;
  title: string;
  category: string;
  defaultSkills: string[];
  sampleDescription: string;
}
