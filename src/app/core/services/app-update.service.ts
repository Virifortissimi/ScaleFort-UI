import { Injectable, inject } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { SwUpdate } from '@angular/service-worker';
import { filter, take } from 'rxjs/operators';

/**
 * Without this, a deployed fix only reaches returning visitors after a second reload (the service
 * worker serves the cached app first). When a new version is ready we switch to it on the next
 * in-app navigation, as a full page load to that URL, so nobody loses a half-filled form.
 */
@Injectable({ providedIn: 'root' })
export class AppUpdateService {
  private readonly swUpdate = inject(SwUpdate);
  private readonly router = inject(Router);

  init(): void {
    if (!this.swUpdate.isEnabled) {
      return;
    }

    this.swUpdate.versionUpdates
      .pipe(
        filter((event) => event.type === 'VERSION_READY'),
        take(1)
      )
      .subscribe(() => {
        this.router.events
          .pipe(
            filter((event): event is NavigationStart => event instanceof NavigationStart),
            take(1)
          )
          .subscribe((event) => {
            window.location.assign(event.url);
          });
      });

    this.swUpdate.unrecoverable.subscribe(() => window.location.reload());
  }
}
