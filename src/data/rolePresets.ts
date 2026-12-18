import type { CandidateStage, RolePreset } from '../types/resume';

export const CANDIDATE_STAGES: CandidateStage[] = [
  'Student / Intern',
  'Fresher / New Graduate',
  'Early Career (1-3 yrs)',
  'Experienced (3+ yrs)',
];

export const ROLE_PRESETS: RolePreset[] = [
  {
    id: 'frontend',
    title: 'Frontend Engineer',
    category: 'Software Engineering',
    defaultSkills: ['React', 'TypeScript', 'JavaScript', 'HTML/CSS', 'Tailwind CSS', 'REST APIs', 'Git'],
    sampleDescription:
      'Seeking a Frontend Engineer proficient in React, TypeScript, modern CSS, state management, responsive accessibility (WCAG), REST/GraphQL API integration, and automated frontend testing (Jest/Vitest/Playwright).',
  },
  {
    id: 'fullstack',
    title: 'Full-Stack Developer',
    category: 'Software Engineering',
    defaultSkills: ['TypeScript', 'React', 'Node.js', 'Express', 'PostgreSQL', 'REST APIs', 'Docker'],
    sampleDescription:
      'Looking for a Full-Stack Developer experienced in building end-to-end web applications with React/Next.js, Node.js/Express or Python, relational databases (PostgreSQL/MySQL), authentication, cloud deployment, and CI/CD.',
  },
  {
    id: 'data-analyst',
    title: 'Data Analyst',
    category: 'Data & Analytics',
    defaultSkills: ['SQL', 'Python', 'Excel', 'Tableau', 'Power BI', 'Statistics', 'Data Cleaning'],
    sampleDescription:
      'Hiring a Data Analyst skilled in SQL querying, Python (Pandas/NumPy), spreadsheet modeling, dashboarding in Tableau or Power BI, A/B test evaluation, and translating business metrics into clear stakeholder recommendations.',
  },
  {
    id: 'ml-engineer',
    title: 'Machine Learning Intern / Engineer',
    category: 'AI & Data Science',
    defaultSkills: ['Python', 'PyTorch', 'Scikit-learn', 'SQL', 'NLP', 'Model Evaluation', 'Git'],
    sampleDescription:
      'Seeking a Machine Learning Engineer or Intern with strong foundations in Python, PyTorch/TensorFlow, Scikit-learn, feature engineering, NLP or LLM evaluation, experiment tracking, and deploying inference APIs.',
  },
  {
    id: 'backend',
    title: 'Backend Engineer',
    category: 'Software Engineering',
    defaultSkills: ['Node.js / Python / Java', 'SQL', 'System Design', 'APIs', 'Redis', 'Docker'],
    sampleDescription:
      'Looking for a Backend Engineer experienced in designing scalable REST/gRPC APIs, relational and NoSQL data modeling, caching, authentication/security best practices, unit/integration testing, and cloud infrastructure.',
  },
  {
    id: 'product-manager',
    title: 'Associate Product Manager',
    category: 'Product',
    defaultSkills: ['Product Strategy', 'User Research', 'SQL', 'PRDs', 'Roadmapping', 'A/B Testing'],
    sampleDescription:
      'Hiring an Associate Product Manager capable of writing clear product requirement documents (PRDs), conducting user interviews, analyzing funnel metrics in SQL/analytics tools, and collaborating with engineering and design teams.',
  },
];

export const SAMPLE_RESUMES: Array<{
  id: string;
  label: string;
  targetRole: string;
  candidateStage: CandidateStage;
  text: string;
}> = [
  {
    id: 'cs-fresher',
    label: 'CS Grad — Full-Stack Fresher',
    targetRole: 'Full-Stack Developer',
    candidateStage: 'Fresher / New Graduate',
    text: `AARAV SHARMA
Bengaluru, India | aarav.sharma@email.com | +91-98765-43210 | github.com/aaravsharma | linkedin.com/in/aaravsharma

SUMMARY
Final-year B.Tech Computer Science student passionate about building scalable web applications and developer tools. Completed a summer software engineering internship and built three full-stack academic projects.

EDUCATION
B.Tech in Computer Science and Engineering — National Institute of Technology (2022 – 2026)
CGPA: 8.64 / 10.0 | Relevant Coursework: Data Structures & Algorithms, Database Management Systems, Operating Systems, Computer Networks

TECHNICAL SKILLS
Languages: JavaScript, TypeScript, Python, C++, SQL
Frontend: React, HTML5, CSS3, Tailwind CSS
Backend: Node.js, Express.js, REST APIs
Databases & Tools: MongoDB, PostgreSQL, Git, GitHub, Postman

EXPERIENCE
Software Engineering Intern — FinPulse Technologies (May 2025 – July 2025)
- Built reusable dashboard components in React and TypeScript for the internal operations portal.
- Worked on backend API endpoints using Node.js and Express to fetch transaction summaries.
- Helped the QA team fix UI bugs and improve page responsiveness on mobile devices.

PROJECTS
CampusConnect Event Portal | React, Node.js, MongoDB, Tailwind CSS
- Developed a web app for college clubs to publish events and manage student registrations.
- Implemented JWT authentication and role-based login for club organizers and students.

CodeReview Assistant | Python, Flask, OpenAI API
- Created a lightweight CLI and web prototype that checks Python files for style issues and suggests readability improvements.

CERTIFICATIONS
- Meta Front-End Developer Certificate (Coursera, 2024)
- AWS Cloud Practitioner Essentials (2025)`,
  },
  {
    id: 'data-intern',
    label: 'Analytics Student — Data Analyst',
    targetRole: 'Data Analyst',
    candidateStage: 'Student / Intern',
    text: `PRIYA NAIR
Austin, TX | priya.nair@university.edu | (512) 555-0194 | linkedin.com/in/priyanair-data

OBJECTIVE
Detail-oriented Statistics & Economics undergraduate seeking a Data Analyst internship to apply SQL, Python, and visualization skills to product and business decisions.

EDUCATION
B.S. in Statistics and Data Science — University of Texas at Austin (Expected May 2027)
GPA: 3.78 / 4.0 | Dean's List (3 semesters)

SKILLS
Data Analysis: SQL (PostgreSQL), Python (Pandas, NumPy, Matplotlib), R, Microsoft Excel (Pivot Tables, VLOOKUP)
Visualization: Tableau, Google Looker Studio
Concepts: Hypothesis Testing, Linear Regression, Cohort Analysis

PROJECTS
E-Commerce Churn & Cohort Analysis (Python, SQL, Tableau)
- Cleaned and analyzed a 100,000-row retail transaction dataset to identify repeat purchase drop-off points.
- Built an interactive Tableau dashboard tracking monthly customer retention and average order value across 4 regions.

Austin Transit Ridership Study (R, Excel)
- Analyzed public bus ridership trends before and after route schedule changes using regression modeling.

LEADERSHIP & EXPERIENCE
Undergraduate Research Assistant — Economics Dept (Sep 2025 – Present)
- Collected and cleaned survey datasets from 1,200 student respondents in Excel and Python.
- Prepared summary charts and tables for weekly faculty research presentations.

CERTIFICATIONS
Google Data Analytics Professional Certificate (2025)`,
  },
];
