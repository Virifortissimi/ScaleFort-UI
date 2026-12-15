import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CalendlyService } from '../../core/services/calendly.service';

export interface CtaLink {
  label: string;
  link: string;
  queryParams?: Record<string, string>;
}

/**
 * The closing call to action used at the bottom of every marketing page.
 * The secondary action is either a route or (with `bookCall`) the Calendly popup.
 */
@Component({
  selector: 'app-cta-band',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="band-dark" aria-labelledby="cta-band-title">
      <div class="container-base">
        <div class="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            @if (eyebrow()) {
              <p class="overline mb-4">{{ eyebrow() }}</p>
            }
            <h2 id="cta-band-title" class="type-display text-ink m-0">{{ title() }}</h2>
          </div>
          <div>
            @if (body()) {
              <p class="type-body-l text-ink-soft mt-0 mb-8">{{ body() }}</p>
            }
            <div class="flex flex-col sm:flex-row gap-3">
              <a [routerLink]="primary().link" [queryParams]="primary().queryParams" class="btn-primary btn-lg no-underline">
                {{ primary().label }}
              </a>
              @if (bookCall()) {
                <button type="button" class="btn-secondary btn-lg" (click)="calendly.open()">{{ bookCall() }}</button>
              } @else {
                @if (secondary(); as secondaryLink) {
                  <a [routerLink]="secondaryLink.link" [queryParams]="secondaryLink.queryParams" class="btn-secondary btn-lg no-underline">
                    {{ secondaryLink.label }}
                  </a>
                }
              }
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class CtaBandComponent {
  readonly calendly = inject(CalendlyService);

  readonly eyebrow = input<string>();
  readonly title = input.required<string>();
  readonly body = input<string>();
  readonly primary = input.required<CtaLink>();
  readonly secondary = input<CtaLink>();
  /** Label for a "book a call" button that opens Calendly (takes precedence over `secondary`). */
  readonly bookCall = input<string>();
}
