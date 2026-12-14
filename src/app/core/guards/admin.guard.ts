import { CanActivateFn, Router } from '@angular/router';
import { PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { catchError, map, of, switchMap } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ApiService } from '../services/api.service';
import { ToastService } from '../services/toast.service';

/**
 * Admin access is decided server-side (an email allow-list in the API config), so the
 * client cannot know the role up front. We probe the admin-only payout listing: any
 * 401/403 means "not an admin" and the user is sent back to their dashboard.
 */
export const adminGuard: CanActivateFn = (_route, state) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);
  const auth = inject(AuthService);
  const api = inject(ApiService);
  const toast = inject(ToastService);

  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  const loginTree = router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  const token$ = auth.isAuthenticated() ? of('ok') : auth.ensureValidAccessToken();

  return token$.pipe(
    switchMap((token) => {
      if (!token) {
        return of(loginTree);
      }
      return api.getAdminPayoutRequests(undefined, 1).pipe(
        map(() => true),
        catchError(() => {
          toast.error('You do not have access to that page.');
          return of(router.createUrlTree(['/affiliate']));
        })
      );
    })
  );
};
