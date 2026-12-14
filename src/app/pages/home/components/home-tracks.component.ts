import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TrackCardComponent } from '../../../shared/components/track-card.component';
import { SectionHeadComponent } from '../../../shared/sections';
import { TECH_SCHOOL_TRACKS } from '../../../shared/data/tracks.data';

@Component({
  selector: 'app-home-tracks',
  standalone: true,
  imports: [SectionHeadComponent, TrackCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section bg-surface-subtle">
      <div class="container-base">
        <app-section-head
          eyebrow="Tech School"
          title="Pick a track. Get job-ready."
          lead="Next cohort starts 6 February 2027: 3 months of live training, then a 3-month internship."
          actionLabel="All tracks and pricing"
          actionLink="/tech-school/courses"
        />

        <div class="grid grid-cols-1 gap-6 md:grid-cols-3">
          @for (track of tracks; track track.slug) {
            <app-track-card [track]="track" [compact]="true" />
          }
        </div>
      </div>
    </section>
  `,
})
export class HomeTracksComponent {
  readonly tracks = TECH_SCHOOL_TRACKS;
}
