/**
 * Future Creators Tech Camp edition dates. Update these for the next edition: the home-page
 * teaser, countdowns, registration form and schema all switch on automatically.
 */
export const CAMP_START_ISO = '2026-08-03T09:00:00+01:00';
export const CAMP_START_LABEL = 'August 3, 2026';

export function isCampRegistrationOpen(now = Date.now()): boolean {
  return now < new Date(CAMP_START_ISO).getTime();
}
