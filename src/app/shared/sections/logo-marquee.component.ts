import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { CompanyLogo } from '../interfaces/company-logo.interface';

/**
 * Infinite partner-logo strip. The list is rendered twice and shifted by 50% for a
 * seamless loop; the copy is hidden from assistive tech. Stops (and wraps) under
 * reduced motion, and pauses on hover.
 */
@Component({
  selector: 'app-logo-marquee',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="py-10 border-y border-line" [attr.aria-label]="label()">
      <div class="container-base">
        <p class="text-center text-sm text-ink-muted mb-6">{{ label() }}</p>
      </div>
      <div class="marquee">
        <ul class="marquee__track" role="list">
          @for (logo of logos(); track logo.name) {
            <li class="marquee__item">
              @if (failed().has(logo.name)) {
                <span class="marquee__name">{{ logo.name }}</span>
              } @else {
                <img [src]="logo.imageUrl" [alt]="logo.name" loading="lazy" decoding="async" (error)="markFailed(logo.name)" />
              }
            </li>
          }
          @for (logo of logos(); track logo.name) {
            <li class="marquee__item marquee__item--copy" aria-hidden="true">
              @if (failed().has(logo.name)) {
                <span class="marquee__name">{{ logo.name }}</span>
              } @else {
                <img [src]="logo.imageUrl" alt="" loading="lazy" decoding="async" (error)="markFailed(logo.name)" />
              }
            </li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: [`
    :host { display: block; }

    .marquee {
      overflow: hidden;
      mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
    }

    .marquee__track {
      display: flex;
      align-items: center;
      gap: clamp(2.5rem, 6vw, 5rem);
      width: max-content;
      margin: 0;
      padding: 0 2.5rem;
      list-style: none;
      animation: marquee 36s linear infinite;
    }

    .marquee:hover .marquee__track {
      animation-play-state: paused;
    }

    /* Text wordmark used when a hot-linked partner logo fails to load. */
    .marquee__name {
      font-weight: 700;
      font-size: 1.15rem;
      letter-spacing: -0.01em;
      color: var(--ink-tertiary);
      white-space: nowrap;
    }

    .marquee__item img {
      height: 2.25rem;
      width: auto;
      max-width: 9rem;
      object-fit: contain;
      filter: grayscale(1);
      opacity: 0.7;
      transition: filter 200ms ease, opacity 200ms ease;
    }

    .marquee__item img:hover {
      filter: none;
      opacity: 1;
    }

    :host-context(.dark) .marquee__item img {
      filter: grayscale(1) brightness(0) invert(1);
    }

    @keyframes marquee {
      to { transform: translateX(-50%); }
    }

    @media (prefers-reduced-motion: reduce) {
      .marquee { mask-image: none; }
      .marquee__track {
        animation: none;
        flex-wrap: wrap;
        justify-content: center;
        width: auto;
      }
      .marquee__item--copy { display: none; }
    }
  `],
})
export class LogoMarqueeComponent {
  /** Partners whose logo image failed to load (shown as text instead of a broken image). */
  readonly failed = signal<ReadonlySet<string>>(new Set());

  markFailed(name: string): void {
    this.failed.update((set) => new Set(set).add(name));
  }

  readonly logos = input.required<ReadonlyArray<CompanyLogo>>();
  readonly label = input('Our learners and partners work with');
}
