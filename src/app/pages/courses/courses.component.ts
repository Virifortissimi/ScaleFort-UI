import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlanCardComponent } from '../../shared/components/plan-card.component';
import { CohortCountdownComponent } from '../../shared/components/cohort-countdown.component';
import { PlanConfig } from '../../shared/models/plan.model';
import { SchemaService } from '../../core/services/schema.service';
import { FaqService } from '../faq/services/faq.service';
import {
  AccordionComponent,
  AlumniOutcomesComponent,
  CtaBandComponent,
  SectionHeadComponent,
  StatBandComponent,
  TimelineComponent,
} from '../../shared/sections';
import { TECH_SCHOOL_STATS } from '../../shared/data/site-stats.data';
import { TECH_SCHOOL_STAGES } from '../../shared/data/process.data';
import { TECH_SCHOOL_DURATION, TECH_SCHOOL_PRICE_NGN, TECH_SCHOOL_TRACKS } from '../../shared/data/tracks.data';

interface AudienceCard {
  title: string;
  body: string;
}

interface RequirementGroup {
  title: string;
  items: readonly string[];
}

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [
    RouterLink,
    PlanCardComponent,
    CohortCountdownComponent,
    AccordionComponent,
    AlumniOutcomesComponent,
    CtaBandComponent,
    SectionHeadComponent,
    StatBandComponent,
    TimelineComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Hero -->
    <section class="section">
      <div class="container-base grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-12 items-center">
        <div>
          <p class="overline mb-4">Scalefort Tech School</p>
          <h1 class="type-display text-ink m-0">From beginner to job-ready in 12 weeks</h1>
          <p class="type-body-l text-ink-soft mt-6 mb-8 max-w-2xl">
            Master in-demand tech skills, complete a real-world internship, and get connected to employers, all in one structured three-stage programme.
          </p>

          <app-cohort-countdown nextCohortDate="2026-08-15T09:00:00+01:00" [spotsRemaining]="18" />

          <div class="flex flex-col sm:flex-row gap-3 mt-8">
            <a routerLink="/tech-school/apply" class="btn-primary btn-lg no-underline">Apply now</a>
            <a [href]="brochurePath" download="Scalefort-Tech-School-Brochure.pdf" class="btn-secondary btn-lg no-underline">Download brochure</a>
          </div>
        </div>

        <div class="overflow-hidden rounded-[2rem] border border-line bg-surface-raised p-3">
          <img [src]="heroImage" alt="Scalefort tech school learning journey illustration" class="w-full rounded-[1.4rem] object-cover" decoding="async" />
        </div>
      </div>
    </section>

    <app-stat-band [stats]="stats" />

    <!-- Stages -->
    <section class="section">
      <div class="container-base">
        <app-section-head
          eyebrow="How the programme works"
          title="Three stages. One outcome: a job in tech."
          lead="Each phase lasts 12 weeks, fully remote, with live classes and recorded lectures."
        />
        <app-timeline [steps]="stages" />
      </div>
    </section>

    <!-- Tracks -->
    <section class="section bg-surface-subtle" id="tracks">
      <div class="container-base">
        <app-section-head eyebrow="Choose your track" title="Three tracks, one standard" lead="Every track includes the internship stage and recruitment support." />

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (track of tracks; track track.slug) {
            <article class="flex flex-col rounded-[1.25rem] border border-line bg-surface p-5">
              <img [src]="track.image" [alt]="track.imageAlt" class="w-full h-40 object-cover rounded-xl mb-5" loading="lazy" decoding="async" />
              <h3 class="type-h3 text-ink m-0">{{ track.title }}</h3>
              <p class="mt-2 mb-4 text-ink-soft">{{ track.body }}</p>
              <ul class="m-0 mb-5 p-0 list-none flex flex-wrap gap-2">
                @for (tag of track.tags; track tag) {
                  <li class="tag">{{ tag }}</li>
                }
              </ul>
              <dl class="mt-auto grid grid-cols-2 gap-3 border-t border-line pt-4 m-0 text-sm">
                <div><dt class="text-ink-muted">Duration</dt><dd class="m-0 font-semibold text-ink">{{ duration }}</dd></div>
                <div><dt class="text-ink-muted">Tuition</dt><dd class="m-0 font-semibold text-ink">{{ price }}</dd></div>
              </dl>
              <div class="mt-5 flex items-center gap-4">
                <a routerLink="/tech-school/apply" [queryParams]="{ track: track.title }" class="btn-primary btn-sm no-underline">Apply now</a>
                <a [routerLink]="track.detailLink" class="text-sm font-semibold text-ink no-underline hover:underline">Curriculum →</a>
              </div>
            </article>
          }
        </div>
      </div>
    </section>

    <app-alumni-outcomes title="Graduates who took this path" />

    <!-- Who it's for -->
    <section class="section">
      <div class="container-base">
        <app-section-head
          eyebrow="Who is this for?"
          title="Built for learners who want practical outcomes"
          lead="Designed for beginners, career switchers, and professionals who want real project experience and clear hiring preparation."
        />
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            @for (card of audience; track card.title) {
              <article class="rounded-[1.25rem] border border-line bg-surface-raised p-5">
                <h3 class="text-lg font-semibold text-ink m-0 mb-2">{{ card.title }}</h3>
                <p class="m-0 text-sm text-ink-soft leading-relaxed">{{ card.body }}</p>
              </article>
            }
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
            @for (group of requirements; track group.title) {
              <div class="border-t-2 border-green-500 pt-4">
                <h3 class="m-0 mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink">{{ group.title }}</h3>
                <ul class="m-0 p-0 list-none space-y-2 text-sm text-ink-soft">
                  @for (item of group.items; track item) {
                    <li>{{ item }}</li>
                  }
                </ul>
              </div>
            }
          </div>
        </div>
      </div>
    </section>

    <!-- Pricing -->
    <section class="section bg-surface-subtle" id="pricing">
      <div class="container-base">
        <app-section-head
          eyebrow="Simple, flexible pricing"
          title="Choose the payment path that fits your pace"
          lead="Pay in full, pay in instalments, or reserve your seat first and complete the rest with admissions guidance."
        />
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          @for (plan of plans; track plan.title) {
            <app-plan-card [plan]="plan" />
          }
        </div>
        <p class="mt-6 text-sm text-ink-muted">All prices in Nigerian Naira (NGN). Prices subject to review per cohort.</p>
      </div>
    </section>

    <!-- Resources -->
    <section class="section">
      <div class="container-base">
        <app-section-head eyebrow="Helpful resources" title="Plan your next move with more clarity" />
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <article class="rounded-[1.5rem] border border-line bg-surface-raised p-8">
            <p class="overline mb-3">Career planning</p>
            <h3 class="type-h3 text-ink m-0 mb-3">Nigeria Tech Salary Guide 2026</h3>
            <p class="text-ink-soft mb-6">See what entry-level and growth-stage tech roles are paying, then choose the learning path that fits your goals.</p>
            <a [href]="salaryGuidePath" download="Scalefort-Nigeria-Tech-Salary-Guide-2026.pdf" class="btn-primary no-underline">Download the salary guide</a>
          </article>
          <article class="rounded-[1.5rem] border border-line bg-surface-raised p-8">
            <p class="overline overline-amber mb-3">Team sponsorship</p>
            <h3 class="type-h3 text-ink m-0 mb-3">Bulk vouchers for teams and sponsors</h3>
            <p class="text-ink-soft mb-6">Buy training vouchers for staff, graduates, or sponsored learners and give multiple people access to structured tech training.</p>
            <a routerLink="/bulk-vouchers" class="btn-secondary no-underline">Explore bulk vouchers</a>
          </article>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section class="section bg-surface-subtle">
      <div class="container-base grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <app-section-head eyebrow="FAQ" title="Before you apply" actionLabel="All questions" actionLink="/faq" />
        <app-accordion [items]="faqs" />
      </div>
    </section>

    <app-cta-band
      eyebrow="Next cohort"
      title="Start your tech career this cohort."
      body="Apply in three short steps. Our admissions team responds within 24–48 hours."
      [primary]="{ label: 'Apply now', link: '/tech-school/apply' }"
      bookCall="Talk to admissions"
    />
  `,
})
export class CoursesComponent implements OnInit {
  private readonly schema = inject(SchemaService);

  readonly brochurePath = 'assets/pdf/Scalefort Tech School 12-Week Career Program Brochure.pdf';
  readonly salaryGuidePath = 'assets/pdf/Scalefort Nigeria Tech Salary Guide 2026.pdf';
  readonly heroImage = 'assets/images/courses/hero-learning-journey.svg';

  readonly stats = TECH_SCHOOL_STATS;
  readonly stages = TECH_SCHOOL_STAGES;
  readonly tracks = TECH_SCHOOL_TRACKS;
  readonly duration = TECH_SCHOOL_DURATION;
  readonly price = `NGN ${TECH_SCHOOL_PRICE_NGN.toLocaleString('en-NG')}`;
  readonly faqs = inject(FaqService)
    .getFaqs()
    .filter((faq) => /experience|duration|cost|installment|laptop|certificate/i.test(faq.question));

  readonly audience: ReadonlyArray<AudienceCard> = [
    { title: 'Beginners', body: 'Start with structured fundamentals and practical support, no prior experience needed.' },
    { title: 'Career switchers', body: 'Move into tech with portfolio-ready projects and mentorship.' },
    { title: 'Students', body: 'Get job-ready skills, not just certificates, alongside your classroom learning.' },
    { title: 'Working professionals', body: 'Upskill through flexible remote sessions and recorded classes.' },
  ];

  readonly requirements: ReadonlyArray<RequirementGroup> = [
    {
      title: 'Requirements',
      items: ['Basic computer literacy', 'Personal laptop or PC (minimum 250GB storage, 4GB RAM, camera and mic)', 'Passion for problem-solving and continuous growth'],
    },
    {
      title: 'Format',
      items: ['100% remote (live classes and recorded lectures)', 'Each phase lasts 12 weeks', 'Flexible timings for students and working professionals'],
    },
    {
      title: 'Support',
      items: ['Mentor guidance through each phase', 'Project-based learning and internship exposure', 'Recruitment support after training'],
    },
  ];

  readonly plans: ReadonlyArray<PlanConfig> = [
    {
      badge: 'Most Popular',
      badgeType: 'recommended',
      title: 'Full Payment',
      via: 'via Paystack',
      price: 'NGN 300,000',
      period: '/program',
      description: 'Pay once, focus entirely on learning. No balance to track afterwards.',
      primaryCta: { label: 'Enrol Now', link: '/tech-school/apply', queryParams: { plan: 'full' } },
      includesLabel: 'Everything included:',
      features: ['Live weekly sessions', 'Internship placement', 'Recruitment support', 'Alumni network access'],
    },
    {
      badge: 'Flexible',
      badgeType: 'preview',
      title: 'Pay Instalmentally',
      via: 'via Paystack',
      price: 'NGN 150,000',
      period: 'upfront',
      description: 'Secure your spot with NGN 150,000 now. Pay the remaining NGN 150,000 within 2 months of starting.',
      primaryCta: { label: 'Pay Instalmentally', link: '/tech-school/apply', queryParams: { plan: 'instalment' } },
      features: ['Same full programme access', 'Flexible payment timeline', 'No hidden fees', 'Balance due within 2 months'],
    },
    {
      badge: 'Starter Option',
      badgeType: 'free',
      title: 'Reserve My Spot',
      via: 'via Paystack',
      price: 'NGN 50,000',
      period: 'today',
      description: 'Lock in your seat now and complete the remaining tuition later with direct admissions follow-up.',
      primaryCta: { label: 'Reserve My Spot', link: '/tech-school/apply', queryParams: { plan: 'secure_slot' } },
      features: ['Fastest way to hold a seat', 'Great for learners awaiting full funds', 'Admissions support on next payment steps'],
    },
  ];


  ngOnInit(): void {
    this.schema.inject(
      {
        '@context': 'https://schema.org',
        '@type': 'EducationalOrganization',
        name: 'Scalefort Tech School',
        url: 'https://www.scalefort.org/tech-school',
      },
      'schema-edu'
    );
  }
}
