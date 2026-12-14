import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CtaBandComponent, SectionHeadComponent, StatBandComponent, TimelineComponent } from '../../shared/sections';
import { COMPANY_STATS } from '../../shared/data/site-stats.data';
import { STORY_MILESTONES } from '../../shared/data/company-story.data';

interface Pillar {
  label: string;
  title: string;
  body: string;
  href: string;
}

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink, CtaBandComponent, SectionHeadComponent, StatBandComponent, TimelineComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section">
      <div class="container-base">
        <p class="overline mb-4">About Scalefort</p>
        <h1 class="type-display-xl text-ink m-0 max-w-5xl">We are Scalefort</h1>
        <div class="mt-8 grid gap-8 lg:grid-cols-2">
          <p class="type-body-l text-ink m-0">
            ScaleFort is dedicated to empowering tech enthusiasts, programmers, developers, and businesses across Africa through mentorship, resources, and innovative digital solutions.
          </p>
          <p class="type-body-l text-ink-soft m-0">
            We believe in bridging the gap in tech mentorship and resources, fostering innovation, and driving digital transformation across the African continent, one learner and one business at a time.
          </p>
        </div>
      </div>
    </section>

    <div class="container-base pb-16">
      <picture>
        <source
          type="image/webp"
          srcset="assets/images/home/hero-main-640.webp 640w, assets/images/home/hero-main-1280.webp 1280w"
          sizes="(max-width: 1280px) 100vw, 1280px"
        />
        <img
          src="assets/images/home/hero-main.png"
          alt="Scalefort learners and team members collaborating"
          class="h-[18rem] w-full rounded-[1.75rem] object-cover sm:h-[30rem]"
          decoding="async"
        />
      </picture>
    </div>

    <section class="section bg-surface-subtle">
      <div class="container-base grid grid-cols-1 gap-12 md:grid-cols-2">
        <div>
          <p class="overline mb-4">Mission</p>
          <h2 class="type-h1 text-ink m-0">Africa's most trusted tech partner.</h2>
          <p class="mt-5 type-body-l text-ink-soft">
            Training the next generation of developers, building the digital products of tomorrow, and empowering enterprise teams to lead in the digital economy.
          </p>
        </div>
        <div>
          <p class="overline overline-amber mb-4">Vision</p>
          <h2 class="type-h1 text-ink m-0">A thriving African tech ecosystem.</h2>
          <p class="mt-5 type-body-l text-ink-soft">
            Where talent is limitless and opportunity is equally distributed.
          </p>
        </div>
      </div>
    </section>

    <app-stat-band [stats]="stats" eyebrow="Scalefort in numbers" title="Growing with every cohort and client" />

    <section class="section">
      <div class="container-base">
        <app-section-head eyebrow="What we do" title="Three ways we help Africa scale" />
        <div class="grid grid-cols-1 gap-8 lg:grid-cols-3">
          @for (pillar of pillars; track pillar.title) {
            <a [routerLink]="pillar.href" class="group block no-underline border-t-2 border-ink pt-5">
              <p class="m-0 mb-2 text-sm font-semibold text-ink-muted">{{ pillar.label }}</p>
              <h3 class="type-h3 text-ink m-0 group-hover:underline underline-offset-4">{{ pillar.title }} →</h3>
              <p class="mt-3 mb-0 text-ink-soft">{{ pillar.body }}</p>
            </a>
          }
        </div>
      </div>
    </section>

    @if (milestones.length) {
      <section class="section bg-surface-subtle">
        <div class="container-base">
          <app-section-head eyebrow="Our story" title="How we got here" />
          <app-timeline [steps]="milestones" />
        </div>
      </section>
    }

    <app-cta-band
      eyebrow="Ready to scale?"
      title="Build your next step with Scalefort."
      body="Join 100+ learners and businesses already growing with Scalefort."
      [primary]="{ label: 'Start your journey', link: '/tech-school/apply' }"
      [secondary]="{ label: 'Talk to us', link: '/contact' }"
    />
  `,
})
export class AboutComponent {
  readonly stats = COMPANY_STATS;
  readonly milestones = STORY_MILESTONES;

  readonly pillars: ReadonlyArray<Pillar> = [
    {
      label: 'Tech School',
      title: 'Training job-ready talent',
      body: 'Industry-driven curriculum with hands-on learning, real internships, and recruitment support.',
      href: '/tech-school',
    },
    {
      label: 'IT Services',
      title: 'Building digital products',
      body: 'End-to-end software development, cloud integration, API engineering, and DevOps.',
      href: '/it-services',
    },
    {
      label: 'Corporate Training',
      title: 'Upskilling enterprise teams',
      body: 'Customised upskilling programmes aligned directly with your business goals.',
      href: '/corporate-training',
    },
  ];
}
