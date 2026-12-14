import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SectionHeadComponent } from '../../../shared/sections';
import { TECH_SCHOOL_DURATION, TECH_SCHOOL_PRICE_NGN, TECH_SCHOOL_TRACKS } from '../../../shared/data/tracks.data';

@Component({
  selector: 'app-home-tracks',
  standalone: true,
  imports: [RouterLink, SectionHeadComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section bg-surface-subtle">
      <div class="container-base">
        <app-section-head
          eyebrow="Tech School"
          title="Pick a track. Get job-ready."
          lead="Every track follows the same three stages: learn, intern, get hired."
          actionLabel="All tracks and pricing"
          actionLink="/tech-school/courses"
        />

        <div class="grid grid-cols-1 gap-6 md:grid-cols-3">
          @for (track of tracks; track track.slug) {
            <article class="flex flex-col rounded-[1.25rem] border border-line bg-surface p-5">
              <img [src]="track.image" [alt]="track.imageAlt" class="w-full h-36 object-cover rounded-xl mb-5" loading="lazy" decoding="async" />
              <h3 class="type-h3 text-ink m-0">{{ track.title }}</h3>
              <p class="mt-2 mb-4 text-sm text-ink-soft leading-relaxed">{{ track.body }}</p>
              <dl class="mt-auto grid grid-cols-2 gap-3 border-t border-line pt-4 m-0 text-sm">
                <div><dt class="text-ink-muted">Duration</dt><dd class="m-0 font-semibold text-ink">{{ duration }}</dd></div>
                <div><dt class="text-ink-muted">Tuition</dt><dd class="m-0 font-semibold text-ink">{{ price }}</dd></div>
              </dl>
              <div class="mt-5 flex items-center gap-4">
                <a routerLink="/tech-school/apply" [queryParams]="{ track: track.title }" class="btn-primary btn-sm no-underline">Apply</a>
                <a [routerLink]="track.detailLink" class="text-sm font-semibold text-ink no-underline hover:underline">Details →</a>
              </div>
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class HomeTracksComponent {
  readonly tracks = TECH_SCHOOL_TRACKS;
  readonly duration = TECH_SCHOOL_DURATION;
  readonly price = `NGN ${TECH_SCHOOL_PRICE_NGN.toLocaleString('en-NG')}`;
}
