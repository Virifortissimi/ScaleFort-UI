/**
 * The single source for headline numbers used across the marketing site.
 * Update a figure here and every page that shows it stays in sync.
 */
export interface SiteStat {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
}

export const SITE_STATS = {
  learnersTrained: { value: 100, suffix: '+', label: 'Learners trained' },
  projectsDelivered: { value: 50, suffix: '+', label: 'Projects delivered' },
  clientSatisfaction: { value: 98, suffix: '%', label: 'Client satisfaction' },
  businessClients: { value: 10, suffix: '+', label: 'Business clients' },
  corporatePartners: { value: 5, suffix: '+', label: 'Corporate partners' },
  yearsBuilding: { value: 3, suffix: '+', label: 'Years building for Africa' },
  trainingTracks: { value: 3, label: 'Focused career tracks' },
} as const satisfies Record<string, SiteStat>;

export const COMPANY_STATS: ReadonlyArray<SiteStat> = [
  SITE_STATS.learnersTrained,
  SITE_STATS.projectsDelivered,
  SITE_STATS.clientSatisfaction,
  SITE_STATS.corporatePartners,
];

export const IT_SERVICES_STATS: ReadonlyArray<SiteStat> = [
  SITE_STATS.projectsDelivered,
  SITE_STATS.clientSatisfaction,
  SITE_STATS.businessClients,
  SITE_STATS.yearsBuilding,
];

export const CORPORATE_STATS: ReadonlyArray<SiteStat> = [
  SITE_STATS.corporatePartners,
  { ...SITE_STATS.learnersTrained, label: 'Professionals trained' },
  SITE_STATS.clientSatisfaction,
  { value: 6, suffix: '+', label: 'Training programmes' },
];

export const TECH_SCHOOL_STATS: ReadonlyArray<SiteStat> = [
  SITE_STATS.learnersTrained,
  SITE_STATS.trainingTracks,
  { value: 6, label: 'Months: training + internship' },
  { value: 100, suffix: '%', label: 'Remote, live classes' },
];
