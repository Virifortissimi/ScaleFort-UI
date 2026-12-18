import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CtaBandComponent, PageHeroComponent, type PageHeroTile, SectionHeadComponent, StatBandComponent, TimelineComponent } from '../../shared/sections';
import { ProductCardComponent } from '../../shared/components/product-card.component';
import { PRODUCTS } from '../../shared/data/products.data';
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
  imports: [RouterLink, CtaBandComponent, PageHeroComponent, ProductCardComponent, SectionHeadComponent, StatBandComponent, TimelineComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [`
    :host { display: block; }
    .ab-value { display: flex; flex-direction: column; height: 100%; padding: 1.5rem; border: 1px solid var(--border-subtle); border-radius: 1.5rem; background: var(--surface-base); }
    .ab-value__bar { width: 2.5rem; height: 0.4rem; border-radius: 999px; margin-bottom: 1.1rem; }
    .ab-value__title { margin: 0; font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-size: 1.25rem; font-weight: 800; letter-spacing: -0.02em; color: var(--ink-primary); }
    .ab-value__body { margin: 0.6rem 0 0; font-size: 0.95rem; line-height: 1.55; color: var(--ink-secondary); }
  `],
  template: `
    <app-page-hero
      eyebrow="About Scalefort"
      title="We help Africa"
      accentText="build with technology."
      lead="Scalefort trains developers, builds and runs digital products, and upskills enterprise teams, so more people and businesses across Africa can grow with technology."
      [primary]="{ label: 'Work with us', link: '/contact' }"
      [secondary]="{ label: 'See our products', link: '/products' }"
      [facts]="facts"
      [tiles]="tiles"
    />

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
        <app-section-head eyebrow="What we do" title="Four ways we help Africa scale" />
        <div class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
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

    <section class="section bg-surface-subtle">
      <div class="container-base">
        <app-section-head eyebrow="How we work" title="What you can expect from us" />
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          @for (value of values; track value.title) {
            <article class="ab-value">
              <span class="ab-value__bar" [style.background]="value.colour" aria-hidden="true"></span>
              <h3 class="ab-value__title">{{ value.title }}</h3>
              <p class="ab-value__body">{{ value.body }}</p>
            </article>
          }
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container-base">
        <app-section-head
          eyebrow="Our products"
          title="Software we build and run"
          lead="Proof of how we work: live products for schools, hospitals, businesses and communities."
          actionLabel="All products"
          actionLink="/products"
        />
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          @for (product of products; track product.slug) {
            <app-product-card [product]="product" [compact]="true" placement="about" />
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
  readonly products = PRODUCTS;

  readonly facts: readonly string[] = ['Based in Lagos', 'Working across Africa', 'Training, software and teams'];

  readonly tiles: readonly PageHeroTile[] = [
    { label: 'Tech School', title: 'Training job-ready developers', tone: 'green', link: '/tech-school' },
    { label: 'IT Services', title: 'Building digital products', tone: 'ink', link: '/it-services' },
    { label: 'Corporate Training', title: 'Upskilling enterprise teams', tone: 'amber', link: '/corporate-training' },
    { label: 'Products', title: 'Six live products', body: 'Acadence, Hospora, Datara, Komuvo, Ofiis and FoodBot.', tone: 'light', link: '/products' },
  ];

  readonly values: ReadonlyArray<{ title: string; body: string; colour: string }> = [
    { title: 'Practitioner-led', body: 'Our trainers and mentors are working engineers, and our products are built by the same team that builds for clients.', colour: '#0a7a3f' },
    { title: 'Built for African realities', body: 'Software that works on weak connections, bills in Naira and fits local rules, because that is where our users are.', colour: '#fbbf24' },
    { title: 'Outcomes over activity', body: 'We measure success by jobs landed, products shipped and skills gained, not hours spent.', colour: '#e11d48' },
    { title: 'Long-term partners', body: "From a learner's first class to their first job, and from a client's first release to years of support.", colour: '#0a0a0a' },
  ];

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
    {
      label: 'Products',
      title: 'Running our own software',
      body: 'Live products for schools, hospitals, businesses and communities across Africa.',
      href: '/products',
    },
  ];
}
