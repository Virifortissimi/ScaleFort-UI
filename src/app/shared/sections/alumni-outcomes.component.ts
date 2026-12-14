import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CarouselComponent } from './carousel.component';
import { OutcomeCardComponent } from './outcome-card.component';
import { SectionHeadComponent } from './section-head.component';
import { APPROVED_ALUMNI } from '../data/alumni.data';

/** Dark band of graduate outcomes. Optionally filtered to one or more tracks. */
@Component({
  selector: 'app-alumni-outcomes',
  standalone: true,
  imports: [CarouselComponent, OutcomeCardComponent, SectionHeadComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (profiles().length) {
      <section class="band-dark">
        <div class="container-base">
          <app-section-head
            eyebrow="Graduate outcomes"
            [title]="title()"
            lead="Real roles at real companies, from learners who started where you are."
            actionLabel="Meet our alumni"
            actionLink="/alumni"
          />
          <app-carousel label="Graduate outcomes" itemName="graduate" itemWidth="min(21rem, 85%)">
            @for (profile of profiles(); track profile.name) {
              <app-outcome-card [profile]="profile" />
            }
          </app-carousel>
        </div>
      </section>
    }
  `,
})
export class AlumniOutcomesComponent {
  readonly title = input('Where our graduates work now');
  /** Limit to these tracks; empty shows everyone. */
  readonly tracks = input<ReadonlyArray<string>>([]);

  readonly profiles = computed(() => {
    const filter = this.tracks();
    return filter.length ? APPROVED_ALUMNI.filter((profile) => filter.includes(profile.track)) : APPROVED_ALUMNI;
  });
}
