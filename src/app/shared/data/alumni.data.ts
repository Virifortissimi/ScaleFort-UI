import { AlumniProfile } from '../models/alumni.model';

/**
 * Graduate profiles shown on the alumni page, home page and Tech School page.
 * Only `approved` profiles are displayed. Add `previousRole` only when the graduate
 * has confirmed it; outcome cards show the "before" line only when it exists.
 */
export const ALUMNI: ReadonlyArray<AlumniProfile> = [
  {
    name: 'Maureen O.',
    cohort: 'Cohort 2',
    track: 'Backend Development (.NET)',
    currentRole: 'Software Engineer',
    company: 'Sterling Bank',
    quote: 'Scalefort provided me with a solid foundation in programming, equipping me with the technical skills I needed to thrive in the tech industry. The hands-on learning approach, coupled with expert mentorship, helped me build confidence.',
    approved: true,
    linkedInUrl: 'https://linkedin.com/in/maureen-o',
  },
  {
    name: 'Bakare Halimat',
    cohort: 'Cohort 2',
    track: 'Frontend Development',
    currentRole: 'Frontend Engineer',
    company: 'Wema Bank',
    quote: 'Scalefort gave me the skills and confidence to excel in tech. The hands-on projects, expert mentorship, and real-world focus made all the difference in landing my first role.',
    approved: true,
    linkedInUrl: 'https://linkedin.com/in/bakare-halimat',
  },
  {
    name: 'Samuel Akinwole',
    cohort: 'Cohort 2',
    track: 'Backend Development (.NET)',
    currentRole: 'Software Architect',
    company: 'Kaybill Technologies',
    quote: 'Scalefort was a game-changer for me. The structured learning, practical projects, and supportive mentors provided all I needed to transition into tech confidently.',
    approved: true,
    linkedInUrl: 'https://linkedin.com/in/samuel-akinwole',
  },
  {
    name: 'Eghosa J.',
    cohort: 'Cohort 3',
    track: 'Cloud Engineering',
    currentRole: 'Cloud DevOps Engineer',
    company: 'Kuda Bank',
    quote: "Mastering AWS and Terraform at Scalefort allowed me to build resilient systems for one of Africa's fastest-growing fintechs. The curriculum is truly industry-aligned.",
    approved: true,
    linkedInUrl: 'https://linkedin.com/in/eghosa-j',
  },
  {
    name: 'Simisola A.',
    cohort: 'Cohort 3',
    track: 'UI/UX Design',
    currentRole: 'Product Designer',
    company: 'Paystack',
    quote: "Thinking in systems and understanding user psychology changed my design perspective. Scalefort doesn't just teach tools; they teach design thinking.",
    approved: true,
    linkedInUrl: 'https://linkedin.com/in/simisola-a',
  },
  {
    name: 'David O.',
    cohort: 'Cohort 1',
    track: 'Data Analysis',
    currentRole: 'Business Intelligence Analyst',
    company: 'Interswitch',
    quote: 'Turning raw data into actionable insights was a superpower I gained at Scalefort. I now lead data-driven decisions that impact millions of transactions.',
    approved: true,
    linkedInUrl: 'https://linkedin.com/in/david-o',
  },
  {
    name: 'Oluwaseun T.',
    cohort: 'Cohort 2',
    track: 'Frontend Development',
    currentRole: 'Senior Frontend Engineer',
    company: 'Microsoft',
    quote: 'Global standards are the baseline at Scalefort. The focus on performance and accessibility is why I was able to stand out in a global hiring process.',
    approved: true,
    linkedInUrl: 'https://linkedin.com/in/oluwaseun-t',
  },
  {
    name: 'Chinyere U.',
    cohort: 'Cohort 1',
    track: 'Cybersecurity',
    currentRole: 'Security Consultant',
    company: 'Access Bank',
    quote: 'Zero trust and Privacy-by-Design are not just buzzwords at Scalefort. They are foundational principles that I now apply daily to protect customer data.',
    approved: true,
    linkedInUrl: 'https://linkedin.com/in/chinyere-u',
  },
];

export const APPROVED_ALUMNI: ReadonlyArray<AlumniProfile> = ALUMNI.filter((profile) => profile.approved);
