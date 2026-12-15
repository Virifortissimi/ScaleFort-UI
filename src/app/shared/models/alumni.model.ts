export interface AlumniProfile {
  name: string;
  cohort: string;
  track: string;
  currentRole: string;
  company: string;
  linkedInUrl?: string;
  quote: string;
  approved: boolean;
  /** Role before Scalefort. Only set when the graduate has confirmed it; cards omit the "before" line otherwise. */
  previousRole?: string;
  photoUrl?: string;
  /** Weeks from graduation to the current role, if known and confirmed. */
  hiredWithinWeeks?: number;
}
