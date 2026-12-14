import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CtaBandComponent, StatBandComponent } from '../../../shared/sections';
import { CASE_STUDIES } from '../../../shared/data/case-studies.data';
import { IT_SERVICES_STATS } from '../../../shared/data/site-stats.data';

@Component({
  selector: 'app-portfolio',
  standalone: true,
  imports: [RouterLink, CtaBandComponent, StatBandComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section">
      <div class="container-base">
        <p class="overline overline-amber mb-4">Portfolio</p>
        <h1 class="type-display text-ink m-0 max-w-4xl">Selected IT services case studies</h1>
        <div class="mt-6 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <p class="type-body-l text-ink-soft m-0">
            Real delivery outcomes across product engineering, cloud, and enterprise integration projects.
          </p>
          <p class="m-0 text-sm text-ink-muted">
            Some projects are presented in anonymised form to respect client confidentiality while still showing the kinds of outcomes we help teams achieve.
          </p>
        </div>
        <div class="mt-8 flex flex-col sm:flex-row gap-3">
          <a routerLink="/it-services/quote" class="btn-primary btn-lg no-underline">Start your project</a>
          <a routerLink="/it-services" class="btn-secondary btn-lg no-underline">Back to IT Services</a>
        </div>
      </div>
    </section>

    <section class="pb-24">
      <div class="container-base">
        @if (studies.length) {
          <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
            @for (study of studies; track study.client) {
              <article class="flex flex-col gap-5 rounded-[1.5rem] border border-line bg-surface-raised p-6">
                <img [src]="study.imageUrl" [alt]="study.imageAlt" class="h-52 w-full rounded-xl object-cover" loading="lazy" decoding="async" />
                <div class="flex flex-wrap items-center gap-3">
                  <p class="m-0 text-xs font-semibold uppercase tracking-[0.14em] text-accent-it">{{ study.sector }}</p>
                  <span class="tag">Confidential delivery</span>
                </div>
                <h2 class="type-h3 text-ink m-0">{{ study.client }}</h2>
                <dl class="m-0 space-y-3 text-sm leading-7">
                  @if (study.challenge) {
                    <div><dt class="inline font-semibold text-ink">Challenge: </dt><dd class="inline m-0 text-ink-soft">{{ study.challenge }}</dd></div>
                  }
                  @if (study.solution) {
                    <div><dt class="inline font-semibold text-ink">Solution: </dt><dd class="inline m-0 text-ink-soft">{{ study.solution }}</dd></div>
                  }
                  <div><dt class="inline font-semibold text-ink">Result: </dt><dd class="inline m-0 text-ink">{{ study.result }}</dd></div>
                </dl>
                @if (study.techStack.length) {
                  <ul class="mt-auto m-0 p-0 list-none flex flex-wrap gap-2">
                    @for (tech of study.techStack; track tech) {
                      <li class="tag">{{ tech }}</li>
                    }
                  </ul>
                }
              </article>
            }
          </div>
        } @else {
          <div class="rounded-[1.5rem] border border-line bg-surface-raised p-10 text-center">
            <h2 class="type-h3 text-ink mb-2">No case studies published yet</h2>
            <p class="text-ink-soft mb-6">Client-approved examples will appear here as soon as they are cleared.</p>
            <a routerLink="/it-services/quote" class="btn-secondary no-underline">Request a consultation</a>
          </div>
        }
      </div>
    </section>

    <app-stat-band [stats]="stats" />

    <app-cta-band
      eyebrow="Ready to build with Scalefort?"
      title="Let's scope your next product."
      body="If you have an idea, an existing system to improve, or a delivery bottleneck to solve, we can help you shape the next step."
      [primary]="{ label: 'Request a project quote', link: '/it-services/quote' }"
      [secondary]="{ label: 'Talk to Scalefort', link: '/contact' }"
    />
  `,
})
export class PortfolioComponent {
  readonly studies = CASE_STUDIES;
  readonly stats = IT_SERVICES_STATS;
}
