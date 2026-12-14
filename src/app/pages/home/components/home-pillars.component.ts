import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SectionHeadComponent, TabComponent, TabsComponent } from '../../../shared/sections';

interface Pillar {
  tab: string;
  name: string;
  pitch: string;
  points: readonly string[];
  primary: { label: string; link: string };
  secondary: { label: string; link: string };
  image: string;
  imageAlt: string;
  /** Optional WebP sources (much smaller than the PNG fallback). */
  webpSrcset?: string;
}

/** "Three ways to scale" — one tab per audience, replacing the old three-card grid. */
@Component({
  selector: 'app-home-pillars',
  standalone: true,
  imports: [RouterLink, SectionHeadComponent, TabsComponent, TabComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section">
      <div class="container-base">
        <app-section-head
          eyebrow="What we do"
          title="One company. Three ways to scale."
          lead="Whether you're starting a career, growing a business, or upskilling a team, there's a path built for you."
        />

        <app-tabs label="Choose who Scalefort is for">
          @for (pillar of pillars; track pillar.tab) {
            <app-tab [label]="pillar.tab">
              <div class="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center rounded-[1.75rem] border border-line bg-surface-raised p-6 sm:p-10">
                <div>
                  <h3 class="type-h1 text-ink m-0">{{ pillar.name }}</h3>
                  <p class="type-body-l text-ink-soft mt-4 mb-6">{{ pillar.pitch }}</p>
                  <ul class="m-0 mb-8 p-0 list-none space-y-3">
                    @for (point of pillar.points; track point) {
                      <li class="flex gap-3 text-ink">
                        <svg class="mt-1 h-5 w-5 flex-none text-green-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M20 6L9 17l-5-5" stroke-linecap="round" stroke-linejoin="round" /></svg>
                        <span>{{ point }}</span>
                      </li>
                    }
                  </ul>
                  <div class="flex flex-col sm:flex-row gap-3">
                    <a [routerLink]="pillar.primary.link" class="btn-primary no-underline">{{ pillar.primary.label }}</a>
                    <a [routerLink]="pillar.secondary.link" class="btn-secondary no-underline">{{ pillar.secondary.label }}</a>
                  </div>
                </div>
                <picture>
                  @if (pillar.webpSrcset) {
                    <source type="image/webp" [attr.srcset]="pillar.webpSrcset" sizes="(max-width: 1024px) 100vw, 50vw" />
                  }
                  <img
                    [src]="pillar.image"
                    [alt]="pillar.imageAlt"
                    class="w-full aspect-[4/3] object-cover rounded-[1.25rem]"
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
              </div>
            </app-tab>
          }
        </app-tabs>
      </div>
    </section>
  `,
})
export class HomePillarsComponent {
  readonly pillars: ReadonlyArray<Pillar> = [
    {
      tab: 'For career starters',
      name: 'Tech School',
      pitch: 'Industry-driven curriculum with hands-on learning, real internships, and recruitment support.',
      points: ['3 focused tracks: .NET, Frontend and Coding with AI', '3 months of training + a 3-month internship, 100% remote', 'Internship experience and recruitment support'],
      primary: { label: 'Explore courses', link: '/tech-school/courses' },
      secondary: { label: 'Apply now', link: '/tech-school/apply' },
      image: 'assets/images/home/home-video-1.png',
      imageAlt: 'Scalefort learners in a live class session',
    },
    {
      tab: 'For businesses',
      name: 'IT Services',
      pitch: 'End-to-end software development, cloud integration, API engineering, and DevOps for growing businesses.',
      points: ['Web platforms, e-commerce, and APIs', 'Cloud integration and DevOps pipelines', '50+ projects delivered with 98% client satisfaction'],
      primary: { label: 'Get a quote', link: '/it-services/quote' },
      secondary: { label: 'View our work', link: '/it-services/portfolio' },
      image: 'assets/images/process/process-build.png',
      webpSrcset: 'assets/images/process/process-build-640.webp 640w, assets/images/process/process-build-1024.webp 1024w',
      imageAlt: 'Software developer coding across dual monitors',
    },
    {
      tab: 'For enterprise teams',
      name: 'Corporate Training',
      pitch: 'Customised upskilling programmes for enterprise teams, tailored to your business goals.',
      points: ['Programmes designed around your team and stack', 'From cloud migration to cybersecurity', 'Flexible delivery for working professionals'],
      primary: { label: 'Train my team', link: '/corporate-training/apply' },
      secondary: { label: 'Learn more', link: '/corporate-training' },
      image: 'assets/images/process/process-discover.png',
      webpSrcset: 'assets/images/process/process-discover-640.webp 640w, assets/images/process/process-discover-1024.webp 1024w',
      imageAlt: 'Team planning a project together in a modern Lagos office',
    },
  ];
}
