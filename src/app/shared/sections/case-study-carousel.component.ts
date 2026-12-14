import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CarouselComponent } from './carousel.component';
import { SectionHeadComponent } from './section-head.component';
import { CASE_STUDIES } from '../data/case-studies.data';

/** Carousel of client delivery examples (Home and IT Services). */
@Component({
  selector: 'app-case-study-carousel',
  standalone: true,
  imports: [CarouselComponent, SectionHeadComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section">
      <div class="container-base">
        <app-section-head
          [eyebrow]="eyebrow()"
          [title]="title()"
          lead="A sample of projects where we moved teams from idea to production."
          actionLabel="Full portfolio"
          actionLink="/it-services/portfolio"
        />
        <app-carousel label="Client projects" itemName="project" itemWidth="min(24rem, 85%)">
          @for (study of studies; track study.client) {
            <article class="flex flex-col rounded-[1.25rem] border border-line bg-surface-raised p-5">
              <img [src]="study.imageUrl" [alt]="study.imageAlt" class="w-full h-44 object-cover rounded-xl mb-5" loading="lazy" decoding="async" />
              <p class="m-0 text-xs font-semibold uppercase tracking-[0.14em] text-accent-it">{{ study.sector }}</p>
              <h3 class="type-h3 text-ink mt-2 mb-3">{{ study.client }}</h3>
              <p class="m-0 text-sm text-ink-soft leading-relaxed">{{ study.result }}</p>
              @if (study.techStack.length) {
                <ul class="mt-auto pt-5 m-0 p-0 list-none flex flex-wrap gap-2">
                  @for (tech of study.techStack; track tech) {
                    <li class="tag">{{ tech }}</li>
                  }
                </ul>
              }
            </article>
          }
        </app-carousel>
      </div>
    </section>
  `,
})
export class CaseStudyCarouselComponent {
  readonly eyebrow = input('Client work');
  readonly title = input('Recent delivery outcomes');
  readonly studies = CASE_STUDIES;
}
