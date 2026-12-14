import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ProcessStep } from '../data/process.data';

/** Numbered steps joined by a line: horizontal on desktop, vertical on mobile. */
@Component({
  selector: 'app-timeline',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ol class="timeline" [style.--steps]="steps().length">
      @for (step of steps(); track step.title; let i = $index) {
        <li class="timeline__step">
          <span class="timeline__marker" aria-hidden="true">{{ (i + 1).toString().padStart(2, '0') }}</span>
          <div class="timeline__body">
            <h3 class="type-h3 text-ink m-0">{{ step.title }}</h3>
            <p class="mt-2 mb-0 text-ink-soft leading-relaxed">{{ step.body }}</p>
            @if (step.points?.length) {
              <ul class="mt-4 mb-0 p-0 list-none flex flex-wrap gap-2">
                @for (point of step.points; track point) {
                  <li class="tag">{{ point }}</li>
                }
              </ul>
            }
          </div>
        </li>
      }
    </ol>
  `,
  styles: [`
    :host { display: block; }

    .timeline {
      position: relative;
      display: grid;
      gap: 2rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .timeline__step {
      position: relative;
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 1.25rem;
    }

    /* Vertical connector on mobile */
    .timeline__step:not(:last-child)::before {
      content: '';
      position: absolute;
      left: 1.5rem;
      top: 3.25rem;
      bottom: -2rem;
      width: 2px;
      background: var(--border-subtle);
    }

    .timeline__marker {
      position: relative;
      z-index: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 3rem;
      height: 3rem;
      border-radius: 999px;
      background: var(--ink-primary);
      color: var(--surface-base);
      font-family: 'Geist Mono', ui-monospace, monospace;
      font-weight: 700;
      font-size: 0.85rem;
    }

    @media (min-width: 768px) {
      .timeline {
        grid-template-columns: repeat(var(--steps), minmax(0, 1fr));
        gap: 2.5rem;
      }

      .timeline__step {
        grid-template-columns: 1fr;
      }

      /* Horizontal connector on desktop */
      .timeline__step:not(:last-child)::before {
        left: 3.75rem;
        right: -2.5rem;
        top: 1.5rem;
        bottom: auto;
        width: auto;
        height: 2px;
      }
    }
  `],
})
export class TimelineComponent {
  readonly steps = input.required<ReadonlyArray<ProcessStep>>();
}
