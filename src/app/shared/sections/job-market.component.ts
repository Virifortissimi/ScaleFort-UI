import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { JobMarketData, hasJobMarketData } from '../data/job-market.data';

/**
 * "Why tech, why now" dark band: sourced headline numbers plus salary ranges per track,
 * drawn as bars on a shared scale. Renders nothing until job-market.data.ts is filled in.
 */
@Component({
  selector: 'app-job-market',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (visible()) {
      <section class="band-dark" aria-labelledby="job-market-title">
        <div class="container-base">
          <div class="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div>
              <p class="overline mb-3">Why tech, why now</p>
              <h2 id="job-market-title" class="type-h1 text-ink">The Nigerian tech market is hiring</h2>
              @if (data().highlights.length) {
                <dl class="mt-10 grid grid-cols-2 gap-6 m-0">
                  @for (item of data().highlights; track item.label) {
                    <div class="flex flex-col-reverse border-t border-line pt-4">
                      <dt class="mt-2 text-sm text-ink-soft">{{ item.label }}</dt>
                      <dd class="m-0 font-display text-4xl font-extrabold text-ink tracking-tight">{{ item.value }}</dd>
                    </div>
                  }
                </dl>
              }
            </div>

            @if (data().roles.length) {
              <div class="rounded-[1.5rem] border border-line bg-surface-raised p-6 sm:p-8">
                <p class="m-0 mb-6 text-sm font-semibold text-ink">Typical salary ranges (NGN per {{ data().roles[0].period }})</p>
                <ul class="m-0 p-0 list-none space-y-5">
                  @for (role of data().roles; track role.track) {
                    <li>
                      <div class="flex items-baseline justify-between gap-4 text-sm">
                        <span class="font-medium text-ink">{{ role.track }}</span>
                        <span class="text-ink-soft tabular-nums">{{ format(role.salaryRangeNgn[0]) }} – {{ format(role.salaryRangeNgn[1]) }}</span>
                      </div>
                      <div class="mt-2 h-2.5 rounded-full bg-surface-subtle relative" aria-hidden="true">
                        <span
                          class="absolute inset-y-0 rounded-full bg-gradient-to-r from-green-500 to-green-300"
                          [style.left.%]="(role.salaryRangeNgn[0] / maxSalary()) * 100"
                          [style.width.%]="((role.salaryRangeNgn[1] - role.salaryRangeNgn[0]) / maxSalary()) * 100"
                        ></span>
                      </div>
                      @if (role.demandNote) {
                        <p class="m-0 mt-1.5 text-xs text-ink-muted">{{ role.demandNote }}</p>
                      }
                    </li>
                  }
                </ul>
              </div>
            }
          </div>

          <p class="mt-10 text-xs text-ink-muted">
            Source:
            @if (data().sourceUrl) {
              <a [href]="data().sourceUrl" target="_blank" rel="noopener noreferrer" class="underline">{{ data().source }}</a>
            } @else {
              {{ data().source }}
            }
            ({{ data().year }})
          </p>
        </div>
      </section>
    }
  `,
})
export class JobMarketComponent {
  readonly data = input.required<JobMarketData>();

  readonly visible = computed(() => hasJobMarketData(this.data()));
  readonly maxSalary = computed(() => Math.max(1, ...this.data().roles.map((role) => role.salaryRangeNgn[1])));

  format(value: number): string {
    return value >= 1_000_000 ? `₦${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M` : `₦${Math.round(value / 1000)}k`;
  }
}
