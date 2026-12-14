export interface ProcessStep {
  title: string;
  body: string;
  points?: readonly string[];
}

/** How Scalefort runs any engagement (home page). */
export const COMPANY_PROCESS: ReadonlyArray<ProcessStep> = [
  {
    title: 'Discover and align',
    body: 'We clarify goals, scope, and success metrics so everyone moves in one direction from day one.',
  },
  {
    title: 'Build with iterations',
    body: 'Weekly execution cycles keep quality high while giving you visible progress and room to refine.',
  },
  {
    title: 'Launch and scale',
    body: 'We finalise handover, optimise performance, and support your team through growth and adoption.',
  },
];

/** The three Tech School stages. */
export const TECH_SCHOOL_STAGES: ReadonlyArray<ProcessStep> = [
  {
    title: 'Learn',
    body: '3 months of live classes, recorded lectures, and expert-led sessions on the core principles and technologies employers actually hire for.',
    points: ['Foundational concepts', 'Live expert sessions', 'Hands-on projects'],
  },
  {
    title: 'Intern',
    body: 'A 3-month internship on live systems. Work on real projects alongside mentors and peers, and build a portfolio that shows you can deliver.',
    points: ['Industry-level projects', 'Collaborative teams', 'Portfolio development'],
  },
  {
    title: 'Get hired',
    body: 'We help you land the job with resume building, mock interviews, and direct connections to hiring managers.',
    points: ['Resume building', 'Mock interviews', 'Networking with employers'],
  },
];

/** IT Services delivery process. */
export const IT_SERVICES_PROCESS: ReadonlyArray<ProcessStep> = [
  { title: 'Discovery & planning', body: 'Requirement analysis, project scoping, and technical architecture planning.' },
  { title: 'Design & prototyping', body: 'UI/UX design and interactive prototyping validated with stakeholders.' },
  { title: 'Development', body: 'Agile sprints with weekly demos, transparent progress, and iterative delivery.' },
  { title: 'Deployment & support', body: 'CI/CD implementation, production launch, and ongoing maintenance.' },
];
