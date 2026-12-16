import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * A small spinner with a label. Use it while data loads, instead of skeleton cards.
 *   <app-loader label="Loading events" />
 */
@Component({
  selector: 'app-loader',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="loader text-text-muted" role="status" aria-live="polite">
      <span class="loader__ring" aria-hidden="true"></span>
      <span class="loader__label">{{ label() }}…</span>
    </div>
  `,
  styles: [`
    .loader {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.625rem;
      padding: 3rem 0;
      font-size: 0.875rem;
    }
    .loader__ring {
      width: 1.125rem;
      height: 1.125rem;
      border-radius: 9999px;
      border: 2px solid currentColor;
      border-right-color: transparent;
      animation: loader-spin 0.7s linear infinite;
    }
    @keyframes loader-spin { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) {
      .loader__ring { animation-duration: 2s; }
    }
  `],
})
export class LoaderComponent {
  readonly label = input('Loading');
}
