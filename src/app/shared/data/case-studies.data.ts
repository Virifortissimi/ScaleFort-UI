import { CaseStudy } from '../models/case-study.model';

export interface CaseStudyCard extends CaseStudy {
  imageUrl: string;
  imageAlt: string;
}

/** Client-cleared delivery examples, shown on Home, IT Services and Portfolio. */
export const CASE_STUDIES: ReadonlyArray<CaseStudyCard> = [
  {
    client: 'Confidential Fintech Client',
    sector: 'Financial Services',
    challenge: 'Legacy onboarding flow caused drop-offs and delayed account activation.',
    solution: 'Built a modern web onboarding flow, integrated secure KYC APIs, and introduced an automated verification pipeline.',
    result: 'Activation turnaround reduced from days to same-day onboarding for most applicants.',
    techStack: ['Angular', '.NET', 'REST APIs', 'PostgreSQL'],
    imageUrl: 'assets/images/services/service-api-development.svg',
    imageAlt: 'Financial services case study illustration',
  },
  {
    client: 'Confidential Retail Client',
    sector: 'E-Commerce',
    challenge: 'Checkout instability and fragmented payment logic impacted conversion reliability.',
    solution: 'Re-architected checkout modules, integrated payment gateways with fallback logic, and hardened deployment pipelines.',
    result: 'Checkout reliability improved and customer support escalations dropped after release.',
    techStack: ['Angular', 'Node.js', 'Paystack', 'Docker'],
    imageUrl: 'assets/images/services/service-ecommerce.svg',
    imageAlt: 'E-commerce case study illustration',
  },
  {
    client: 'Confidential Enterprise Client',
    sector: 'Corporate Training Operations',
    challenge: 'Manual reporting and disconnected systems slowed training programme delivery.',
    solution: 'Implemented centralised APIs, reporting dashboards, and role-based workflows for training coordination.',
    result: 'Programme operations became measurable and reporting cycles shortened significantly.',
    techStack: ['Python', 'FastAPI', 'Power BI', 'Azure'],
    imageUrl: 'assets/images/services/service-cloud-devops.svg',
    imageAlt: 'Enterprise operations case study illustration',
  },
  {
    client: 'Operations Dashboard for Service Team',
    sector: 'Logistics',
    result: 'Designed and deployed a real-time dashboard for task monitoring, improving decision speed and cross-team visibility.',
    techStack: [],
    imageUrl: 'assets/images/services/service-web-development.svg',
    imageAlt: 'Operations dashboard project case study illustration',
  },
];
