import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { HomeHeroComponent } from './components/home-hero.component';
import { HomeTechCampComponent } from './components/home-tech-camp.component';
import { HomeBlogComponent } from './components/home-blog.component';
import { HomePillarsComponent } from './components/home-pillars.component';
import { HomeTracksComponent } from './components/home-tracks.component';
import { HomeProductsComponent } from './components/home-products.component';
import {
  AccordionComponent,
  AlumniOutcomesComponent,
  CaseStudyCarouselComponent,
  CtaBandComponent,
  JobMarketComponent,
  LogoMarqueeComponent,
  SectionHeadComponent,
  StatBandComponent,
  TimelineComponent,
} from '../../shared/sections';
import { SchemaService } from '../../core/services/schema.service';
import { FaqService } from '../faq/services/faq.service';
import { companyLogos } from '../../shared/data/company-logos.data';
import { COMPANY_STATS } from '../../shared/data/site-stats.data';
import { JOB_MARKET, hasJobMarketData } from '../../shared/data/job-market.data';
import { COMPANY_PROCESS } from '../../shared/data/process.data';

@Component({
  selector: 'app-home',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    HomeHeroComponent,
    HomeTechCampComponent,
    HomeBlogComponent,
    HomePillarsComponent,
    HomeTracksComponent,
    HomeProductsComponent,
    AccordionComponent,
    AlumniOutcomesComponent,
    CaseStudyCarouselComponent,
    CtaBandComponent,
    JobMarketComponent,
    LogoMarqueeComponent,
    SectionHeadComponent,
    StatBandComponent,
    TimelineComponent,
  ],
  template: `
    <app-home-hero />
    <app-logo-marquee [logos]="logos" label="Part of the Scalefort ecosystem" />

    @if (showJobMarket) {
      <app-job-market [data]="jobMarket" />
    } @else {
      <app-stat-band [stats]="stats" eyebrow="Scalefort in numbers" title="Training, building, and scaling across Africa" />
    }

    <app-home-pillars />
    <app-home-tracks />
    <app-home-products />
    <app-alumni-outcomes />
    <app-case-study-carousel />

    <section class="section bg-surface-subtle">
      <div class="container-base">
        <app-section-head
          eyebrow="How we work"
          title="A simple system that ships outcomes"
          lead="Clear milestones, visible progress, and practical support from kickoff to delivery."
        />
        <app-timeline [steps]="process" />
      </div>
    </section>

    <app-home-tech-camp />
    <app-home-blog />

    <section class="section bg-surface-subtle">
      <div class="container-base grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <app-section-head
          eyebrow="FAQ"
          title="Questions, answered"
          actionLabel="All questions"
          actionLink="/faq"
        />
        <app-accordion [items]="faqs" />
      </div>
    </section>

    <app-cta-band
      eyebrow="Ready to scale?"
      title="Your next move starts here."
      body="Join 100+ learners and businesses already growing with Scalefort. Whether you're starting a career or upskilling a team, we have the path."
      [primary]="{ label: 'Start your journey', link: '/tech-school/apply' }"
      bookCall="Talk to us"
    />
  `,
})
export class HomeComponent implements OnInit {
  private readonly schema = inject(SchemaService);

  readonly logos = companyLogos;
  readonly stats = COMPANY_STATS;
  readonly jobMarket = JOB_MARKET;
  readonly showJobMarket = hasJobMarketData(JOB_MARKET);
  readonly process = COMPANY_PROCESS;
  readonly faqs = inject(FaqService).getFaqs().slice(0, 5);

  ngOnInit(): void {
    this.schema.inject(
      {
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        name: 'Scalefort',
        telephone: '+234-815-840-6306',
        email: 'support@scalefort.org',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Road 4, Lekki Atlantic Gardens Estate, Ajah',
          addressLocality: 'Lagos',
          addressRegion: 'Lagos State',
          addressCountry: 'NG',
        },
        geo: { '@type': 'GeoCoordinates', latitude: 6.4669, longitude: 3.5852 },
      },
      'schema-local'
    );
  }
}
