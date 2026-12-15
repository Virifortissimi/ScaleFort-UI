/**
 * Nigeria tech job-market data for the "Why tech, why now" band.
 *
 * Every figure must come from a citable source (survey, job-board export, report)
 * and keep `source` and `year` filled in. Do not add estimates without a source.
 * While `roles` and `highlights` are both empty, the band does not render.
 *
 * Example entry (replace with real, sourced data):
 *   roles: [{ track: 'Frontend Development', salaryRangeNgn: [250_000, 900_000], period: 'month', demandNote: 'Most-advertised entry role' }]
 *   highlights: [{ value: '…', label: 'Open tech roles in Lagos (Q2 2026)' }]
 */
export interface JobMarketRole {
  track: string;
  /** [min, max] salary in NGN. */
  salaryRangeNgn: readonly [number, number];
  period: 'month' | 'year';
  demandNote?: string;
}

export interface JobMarketHighlight {
  value: string;
  label: string;
}

export interface JobMarketData {
  source: string;
  sourceUrl?: string;
  year: number;
  highlights: ReadonlyArray<JobMarketHighlight>;
  roles: ReadonlyArray<JobMarketRole>;
}

export const JOB_MARKET: JobMarketData = {
  source: '',
  year: 2026,
  highlights: [],
  roles: [],
};

export function hasJobMarketData(data: JobMarketData): boolean {
  return Boolean(data.source) && (data.roles.length > 0 || data.highlights.length > 0);
}
