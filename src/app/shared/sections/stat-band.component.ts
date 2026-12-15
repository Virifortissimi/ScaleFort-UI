import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CountUpDirective } from '../directives/count-up.directive';
import { SiteStat } from '../data/site-stats.data';

/** Full-width dark band of headline numbers. */
@Component({
  selector: 'app-stat-band',
  standalone: true,
  imports: [CountUpDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="band-dark" [attr.aria-label]="title() || 'Scalefort in numbers'">
      <div class="container-base">
        @if (title()) {
          <div class="mb-12 max-w-3xl">
            @if (eyebrow()) {
              <p class="overline mb-3">{{ eyebrow() }}</p>
            }
            <h2 class="type-h1 text-ink">{{ title() }}</h2>
          </div>
        }
        <dl class="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10 m-0">
          @for (stat of stats(); track stat.label) {
            <div class="border-t border-line pt-5">
              <dt class="sr-only">{{ stat.label }}</dt>
              <dd class="m-0">
                <span
                  class="block font-display font-extrabold text-ink leading-none tracking-tighter text-[clamp(2.75rem,6vw,4.5rem)]"
                  [appCountUp]="stat.value"
                  [countPrefix]="stat.prefix ?? ''"
                  [countSuffix]="stat.suffix ?? ''"
                ></span>
                <span class="mt-3 block text-sm text-ink-soft" aria-hidden="true">{{ stat.label }}</span>
              </dd>
            </div>
          }
        </dl>
      </div>
    </section>
  `,
})
export class StatBandComponent {
  readonly stats = input.required<ReadonlyArray<SiteStat>>();
  readonly eyebrow = input<string>();
  readonly title = input<string>();
}
