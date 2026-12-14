import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AlumniProfile } from '../models/alumni.model';

/**
 * Graduate outcome: who they are, the track they took, and where they work now.
 * Shows "previous role →" only when that data has been confirmed (see alumni.data.ts).
 */
@Component({
  selector: 'app-outcome-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="outcome h-full">
      <div class="flex items-center gap-4">
        @if (profile().photoUrl) {
          <img [src]="profile().photoUrl" [alt]="profile().name" class="outcome__avatar object-cover" loading="lazy" decoding="async" />
        } @else {
          <span class="outcome__avatar" aria-hidden="true">{{ initials() }}</span>
        }
        <div class="min-w-0">
          <p class="m-0 font-semibold text-ink truncate">{{ profile().name }}</p>
          <p class="m-0 text-xs text-ink-muted">{{ profile().track }} · {{ profile().cohort }}</p>
        </div>
      </div>

      <div class="outcome__role">
        @if (profile().previousRole) {
          <p class="m-0 text-sm text-ink-muted"><span class="sr-only">Previously </span>{{ profile().previousRole }}</p>
          <span class="outcome__arrow" aria-hidden="true">↓</span>
          <span class="sr-only">Now</span>
        } @else {
          <p class="m-0 text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">Now</p>
        }
        <p class="m-0 font-display text-xl font-bold text-ink leading-tight">{{ profile().currentRole }}</p>
        <p class="m-0 text-sm font-semibold outcome__company">at {{ profile().company }}</p>
      </div>

      <blockquote class="m-0 text-sm leading-relaxed text-ink-soft line-clamp-4">“{{ profile().quote }}”</blockquote>
    </article>
  `,
  styles: [`
    :host { display: block; }

    .outcome {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      padding: 1.5rem;
      border: 1px solid var(--border-subtle);
      border-radius: 1.25rem;
      background: var(--surface-raised);
    }

    .outcome__avatar {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
      width: 3rem;
      height: 3rem;
      border-radius: 999px;
      background: linear-gradient(135deg, var(--green-500), var(--green-700));
      color: #fff;
      font-weight: 700;
    }

    .outcome__role {
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
      padding: 1rem;
      border-radius: 0.9rem;
      background: var(--surface-subtle);
    }

    .outcome__company {
      color: var(--ink-link);
    }

    .outcome__arrow {
      color: var(--green-500);
      font-weight: 700;
      line-height: 1;
    }
  `],
})
export class OutcomeCardComponent {
  readonly profile = input.required<AlumniProfile>();

  readonly initials = computed(() =>
    this.profile()
      .name.split(/\s+/)
      .map((part) => part.charAt(0))
      .join('')
      .slice(0, 2)
      .toUpperCase()
  );
}
