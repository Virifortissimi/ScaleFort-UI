import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { NgClass, isPlatformBrowser } from '@angular/common';
import { TrackCardComponent } from '../../../shared/components/track-card.component';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { CtaBandComponent } from '../../../shared/sections';
import {
  TECH_SCHOOL_DURATION,
  TECH_SCHOOL_PRICE_NGN,
  TECH_SCHOOL_START_LABEL,
  TECH_SCHOOL_TRACKS,
  findTrackBySlug,
} from '../../../shared/data/tracks.data';

/**
 * One data-driven page for every Tech School track (/courses/dotnet, /courses/frontend,
 * /courses/coding-with-ai). The slug comes from route data; content lives in tracks.data.ts.
 */
@Component({
  selector: 'app-track-detail',
  standalone: true,
  imports: [NgClass, RouterLink, CtaBandComponent, TrackCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (track(); as t) {
      <!-- Hero -->
      <section class="td-hero">
        <div class="container-base td-hero__layout">
          <div>
            <p class="td-eyebrow"><span class="td-dot" [ngClass]="'td-dot--' + t.tone" aria-hidden="true"></span>Tech School · Track {{ t.number }}</p>
            <h1 class="td-title">{{ t.title }}</h1>
            <p class="td-lead">{{ t.body }}</p>
            <ul class="td-tags" aria-label="Technologies">
              @for (tag of t.tags; track tag) { <li>{{ tag }}</li> }
            </ul>
            <div class="td-actions">
              <a routerLink="/tech-school/apply" [queryParams]="{ track: t.title }" class="btn-primary btn-lg no-underline">Apply for this track</a>
              <a [href]="brochurePath" download="Scalefort-Tech-School-Brochure.pdf" class="btn-secondary btn-lg no-underline">Download brochure</a>
            </div>
          </div>

          <aside class="td-glance" [ngClass]="'td-glance--' + t.tone" aria-label="Programme at a glance">
            <p class="td-glance__label">At a glance</p>
            <dl>
              <div><dt>Next cohort</dt><dd>{{ startLabel }}</dd></div>
              <div><dt>Training</dt><dd>3 months, live and remote</dd></div>
              <div><dt>Internship</dt><dd>3 months on real projects</dd></div>
              <div><dt>Tuition</dt><dd>{{ price }} + VAT</dd></div>
              <div><dt>Payment</dt><dd>Full, instalments or a deposit</dd></div>
            </dl>
          </aside>
        </div>
      </section>

      <nav class="td-nav" aria-label="On this page">
        <div class="container-base td-nav__inner">
          <ul>
            @for (section of sections; track section.id) {
              <li>
                <a
                  [href]="'#' + section.id"
                  (click)="scrollToSection(section.id, $event)"
                  class="no-underline"
                  [class.is-current]="currentSection() === section.id"
                  [attr.aria-current]="currentSection() === section.id ? 'true' : null"
                >{{ section.title }}</a>
              </li>
            }
          </ul>
          <a routerLink="/tech-school/apply" [queryParams]="{ track: t.title }" class="btn-primary btn-sm no-underline">Apply now</a>
        </div>
      </nav>

      <!-- Overview -->
      <section id="overview" class="section scroll-mt-32">
        <div class="container-base td-split">
          <div>
            <p class="overline mb-3">Overview</p>
            <h2 class="type-h2 text-ink m-0">{{ t.headline }}</h2>
            <p class="type-body-l text-ink-soft mt-4">{{ t.overview }}</p>
          </div>
          <div>
            <p class="td-sub">What you'll learn</p>
            <ul class="td-learn">
              @for (item of t.learn; track item) { <li>{{ item }}</li> }
            </ul>
            <p class="td-sub mt-8">Before you start</p>
            <ul class="td-req">
              @for (item of t.prerequisites; track item) { <li>{{ item }}</li> }
            </ul>
          </div>
        </div>
      </section>

      <!-- Roadmap -->
      <section id="roadmap" class="section scroll-mt-32 bg-surface-subtle">
        <div class="container-base">
          <p class="overline mb-3">Your 6 months</p>
          <h2 class="type-h2 text-ink m-0">From first class to first job</h2>
          <div class="td-road" role="list">
            <div class="td-road__seg td-road__seg--train" [ngClass]="'td-road__seg--' + t.tone" role="listitem">
              <span class="td-road__when">Months 1–3 · starts {{ startShort }}</span>
              <strong>Training</strong>
              <span>Live classes, recorded lectures and weekly build projects across six modules.</span>
            </div>
            <div class="td-road__seg td-road__seg--intern" role="listitem">
              <span class="td-road__when">Months 4–6</span>
              <strong>Internship</strong>
              <span>Ship features on real systems alongside mentors and a team, and build your portfolio.</span>
            </div>
            <div class="td-road__seg td-road__seg--hire" role="listitem">
              <span class="td-road__when">After graduation</span>
              <strong>Get hired</strong>
              <span>CV and LinkedIn reviews, mock interviews and introductions to hiring teams.</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Modules -->
      <section id="outline" class="section scroll-mt-32">
        <div class="container-base">
          <p class="overline mb-3">Curriculum</p>
          <h2 class="type-h2 text-ink m-0">Six modules, one portfolio</h2>
          <ol class="td-mods">
            @for (module of t.modules; track module.title; let i = $index) {
              <li>
                <span class="td-mods__num" [ngClass]="'td-mods__num--' + t.tone">{{ i + 1 < 10 ? '0' + (i + 1) : i + 1 }}</span>
                <div>
                  <h3>{{ module.title }}</h3>
                  <p>{{ module.body }}</p>
                </div>
              </li>
            }
          </ol>
        </div>
      </section>

      <!-- Careers -->
      <section id="careers" class="section scroll-mt-32 bg-surface-subtle">
        <div class="container-base td-split">
          <div>
            <p class="overline mb-3">Careers</p>
            <h2 class="type-h2 text-ink m-0">Roles this track prepares you for</h2>
            <p class="type-body-l text-ink-soft mt-4">See what these roles pay in our Nigeria Tech Salary Guide.</p>
            <a routerLink="/resources/salary-guide" class="td-link no-underline">Get the salary guide →</a>
          </div>
          <ul class="td-roles">
            @for (role of t.roles; track role) { <li>{{ role }}</li> }
          </ul>
        </div>
      </section>

      <!-- Cost -->
      <section id="cost" class="section scroll-mt-32">
        <div class="container-base">
          <p class="overline mb-3">Cost</p>
          <h2 class="type-h2 text-ink m-0">{{ price }} + VAT, three ways to pay</h2>
          <p class="type-body-l text-ink-soft mt-4 max-w-2xl">Covers the 3-month training phase, followed by the 3-month internship. Prices exclude VAT; 7.5% VAT is added at checkout. Choose your plan when you apply.</p>
          <div class="td-plans">
            @for (plan of plans; track plan.title) {
              <div class="td-plan" [class.td-plan--featured]="plan.featured">
                <p class="td-plan__title">{{ plan.title }}</p>
                <p class="td-plan__price">{{ plan.price }} <small>{{ plan.when }}</small></p>
                <p class="td-plan__body">{{ plan.body }}</p>
              </div>
            }
          </div>
          <div class="td-actions">
            <a routerLink="/tech-school/apply" [queryParams]="{ track: t.title }" class="btn-primary btn-lg no-underline">Apply for this track</a>
            <a routerLink="/faq" class="btn-secondary btn-lg no-underline">Payment FAQs</a>
          </div>
        </div>
      </section>

      <!-- Other tracks -->
      <section class="section bg-surface-subtle">
        <div class="container-base">
          <h2 class="type-h3 text-ink m-0">Compare the other tracks</h2>
          <div class="td-others">
            @for (other of otherTracks(); track other.slug) {
              <app-track-card [track]="other" [compact]="true" />
            }
          </div>
        </div>
      </section>

      <app-cta-band
        eyebrow="Next cohort starts 6 February 2027"
        [title]="'Start your ' + t.title + ' journey.'"
        body="Apply with one short form. Our admissions team responds within 24-48 hours."
        [primary]="{ label: 'Apply for this track', link: '/tech-school/apply', queryParams: { track: t.title } }"
        [secondary]="{ label: 'Compare all tracks', link: '/tech-school/courses' }"
      />
    }
  `,
  styles: [
    `
      :host { display: block; }
      .td-hero { padding-block: 120px 64px; }
      .td-hero__layout { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr); gap: clamp(2rem, 5vw, 4.5rem); align-items: center; }
      .td-eyebrow {
        display: inline-flex; align-items: center; gap: 0.55rem; margin: 0 0 1.3rem; padding: 0.42rem 0.9rem;
        border: 1px solid var(--border-default); border-radius: 999px; font-size: 0.85rem; font-weight: 600; color: var(--ink-secondary);
      }
      .td-dot { width: 0.55rem; height: 0.55rem; border-radius: 999px; }
      .td-dot--amber { background: #f59e0b; } .td-dot--green { background: var(--green-500); } .td-dot--rose { background: #e11d48; }
      .td-title { margin: 0; font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-weight: 800; font-size: clamp(2.6rem, 5.4vw, 4.5rem); line-height: 0.98; letter-spacing: -0.045em; color: var(--ink-primary); }
      .td-lead { max-width: 36rem; margin: 1.25rem 0 0; font-size: clamp(1.05rem, 1.2vw, 1.2rem); line-height: 1.6; color: var(--ink-secondary); }
      .td-tags { display: flex; flex-wrap: wrap; gap: 0.5rem; margin: 1.4rem 0 0; padding: 0; list-style: none; }
      .td-tags li { padding: 0.35rem 0.8rem; border-radius: 999px; background: var(--surface-subtle); font-size: 0.82rem; font-weight: 600; color: var(--ink-primary); }
      .td-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 2rem; }

      .td-glance { padding: 1.75rem; border-radius: 1.5rem; }
      .td-glance--amber { background: #fbbf24; color: #0a0a0a; }
      .td-glance--green { background: var(--green-500); color: #0a0a0a; }
      .td-glance--rose { background: #e11d48; color: #ffffff; }
      .td-glance__label { margin: 0 0 1rem; font-size: 0.74rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; opacity: 0.75; }
      .td-glance dl { margin: 0; display: grid; }
      .td-glance dl div { display: flex; justify-content: space-between; gap: 1rem; padding: 0.8rem 0; border-top: 1px solid color-mix(in srgb, currentColor 22%, transparent); }
      .td-glance dt { font-size: 0.9rem; opacity: 0.8; }
      .td-glance dd { margin: 0; font-weight: 700; text-align: right; }

      .td-nav { position: sticky; top: 68px; z-index: 10; border-block: 1px solid var(--border-subtle); background: var(--surface-base); }
      .td-nav__inner { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding-block: 0.6rem; }
      .td-nav ul { display: flex; flex-wrap: wrap; gap: 0.25rem; margin: 0; padding: 0; list-style: none; }
      .td-nav ul a { display: block; padding: 0.5rem 0.85rem; border-radius: 0.7rem; font-size: 0.88rem; font-weight: 600; color: var(--ink-secondary); }
      .td-nav ul a:hover { color: var(--ink-primary); }
      .td-nav ul a.is-current { background: var(--surface-subtle); color: var(--ink-primary); }

      .td-split { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: clamp(2rem, 5vw, 4.5rem); align-items: start; }
      .td-sub { margin: 0 0 0.85rem; font-size: 0.74rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--ink-tertiary); }
      .td-learn { display: grid; gap: 0.6rem; margin: 0; padding: 0; list-style: none; }
      .td-learn li {
        position: relative; padding: 0.95rem 1rem 0.95rem 2.75rem; border: 1px solid var(--border-subtle);
        border-radius: 0.9rem; background: var(--surface-base); font-weight: 600; color: var(--ink-primary);
      }
      .td-learn li::before {
        content: '✓'; position: absolute; left: 0.9rem; top: 50%; transform: translateY(-50%); display: grid; place-items: center;
        width: 1.3rem; height: 1.3rem; border-radius: 999px; background: var(--green-500); color: #0a0a0a; font-size: 0.72rem; font-weight: 800;
      }
      .td-req { margin: 0; padding: 0; list-style: none; display: grid; gap: 0.45rem; }
      .td-req li { padding-left: 1.1rem; position: relative; color: var(--ink-secondary); }
      .td-req li::before { content: '–'; position: absolute; left: 0; color: var(--ink-tertiary); }

      .td-road { display: grid; grid-template-columns: 1fr 1fr 0.8fr; gap: 0.5rem; margin-top: 2.5rem; }
      .td-road__seg { display: flex; flex-direction: column; gap: 0.4rem; padding: 1.5rem; border-radius: 1.25rem; min-height: 12rem; }
      .td-road__seg strong { font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-size: 1.5rem; font-weight: 800; letter-spacing: -0.02em; }
      .td-road__seg span:last-child { margin-top: auto; font-size: 0.92rem; line-height: 1.5; opacity: 0.85; }
      .td-road__when { font-size: 0.74rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; opacity: 0.75; }
      .td-road__seg--amber { background: #fbbf24; color: #0a0a0a; }
      .td-road__seg--green { background: var(--green-500); color: #0a0a0a; }
      .td-road__seg--rose { background: #e11d48; color: #fff; }
      .td-road__seg--intern { background: var(--ink-primary); color: var(--surface-base); }
      .td-road__seg--hire { background: var(--surface-base); border: 1px solid var(--border-default); color: var(--ink-primary); }

      .td-mods { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; margin: 2.5rem 0 0; padding: 0; list-style: none; }
      .td-mods li { display: flex; flex-direction: column; gap: 1rem; padding: 1.4rem; border: 1px solid var(--border-subtle); border-radius: 1.25rem; background: var(--surface-base); }
      .td-mods__num { display: grid; place-items: center; width: 2.4rem; height: 2.4rem; border-radius: 0.7rem; font-weight: 800; font-size: 0.9rem; }
      .td-mods__num--amber { background: #fbbf24; color: #0a0a0a; }
      .td-mods__num--green { background: var(--green-500); color: #0a0a0a; }
      .td-mods__num--rose { background: #e11d48; color: #fff; }
      .td-mods h3 { margin: 0; font-size: 1.1rem; font-weight: 700; color: var(--ink-primary); }
      .td-mods p { margin: 0.35rem 0 0; font-size: 0.92rem; line-height: 1.5; color: var(--ink-secondary); }

      .td-link { display: inline-block; margin-top: 1.25rem; font-weight: 700; color: var(--ink-primary); }
      .td-roles { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; margin: 0; padding: 0; list-style: none; }
      .td-roles li { padding: 1.25rem; border-radius: 1rem; background: var(--surface-base); border: 1px solid var(--border-subtle); font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-size: 1.15rem; font-weight: 700; letter-spacing: -0.01em; color: var(--ink-primary); }

      .td-plans { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; margin-top: 2rem; }
      .td-plan { padding: 1.4rem; border: 1px solid var(--border-subtle); border-radius: 1.25rem; background: var(--surface-base); }
      .td-plan--featured { background: var(--ink-primary); border-color: var(--ink-primary); color: var(--surface-base); }
      .td-plan__title { margin: 0; font-weight: 700; }
      .td-plan__price { margin: 0.5rem 0 0; font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-size: 1.6rem; font-weight: 800; letter-spacing: -0.02em; }
      .td-plan__price small { font-family: 'DM Sans', sans-serif; font-size: 0.8rem; font-weight: 500; letter-spacing: 0; opacity: 0.7; }
      .td-plan__body { margin: 0.5rem 0 0; font-size: 0.9rem; line-height: 1.5; opacity: 0.8; }

      .td-others { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 1.5rem; }

      @media (max-width: 1024px) {
        .td-hero__layout, .td-split { grid-template-columns: 1fr; }
        .td-mods { grid-template-columns: 1fr 1fr; }
        .td-road { grid-template-columns: 1fr; }
        .td-road__seg { min-height: 0; }
      }
      @media (max-width: 640px) {
        .td-hero { padding-block: 104px 48px; }
        .td-nav ul { display: none; }
        .td-nav__inner { justify-content: flex-end; }
        .td-mods, .td-plans, .td-others, .td-roles { grid-template-columns: 1fr; }
      }
    `,
  ],
})
export class TrackDetailComponent implements AfterViewInit {
  private readonly route = inject(ActivatedRoute);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly track = toSignal(this.route.data.pipe(map((data) => findTrackBySlug(data['slug'] as string))), {
    initialValue: findTrackBySlug(this.route.snapshot.data['slug'] as string),
  });
  readonly otherTracks = computed(() => TECH_SCHOOL_TRACKS.filter((t) => t.slug !== this.track()?.slug));

  readonly duration = TECH_SCHOOL_DURATION;
  readonly price = `NGN ${TECH_SCHOOL_PRICE_NGN.toLocaleString('en-NG')}`;
  readonly startLabel = TECH_SCHOOL_START_LABEL;
  readonly startShort = TECH_SCHOOL_START_LABEL.replace('February', 'Feb');
  readonly brochurePath = 'assets/pdf/Scalefort Tech School 12-Week Career Program Brochure.pdf';
  readonly plans = [
    { title: 'Full payment', price: 'NGN 300,000', when: '+ VAT, once', body: 'Pay once, with no balance afterwards.', featured: true },
    { title: 'Instalments', price: 'NGN 150,000', when: '+ VAT upfront', body: 'Then NGN 150,000 + VAT within 2 months of starting.', featured: false },
    { title: 'Secure your seat', price: 'NGN 50,000', when: '+ VAT today', body: 'Hold your place; admissions helps with the rest.', featured: false },
  ];
  readonly sections = [
    { id: 'overview', title: 'Overview' },
    { id: 'roadmap', title: '6-month plan' },
    { id: 'outline', title: 'Modules' },
    { id: 'careers', title: 'Careers' },
    { id: 'cost', title: 'Cost' },
  ];
  readonly currentSection = signal('overview');

  ngAfterViewInit(): void {
    if (!this.isBrowser || typeof IntersectionObserver === 'undefined') {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) {
          this.zone.run(() => this.currentSection.set(visible.target.id));
        }
      },
      { rootMargin: '-20% 0px -70% 0px' }
    );
    this.zone.runOutsideAngular(() => {
      for (const section of this.sections) {
        const el = this.host.nativeElement.querySelector(`#${section.id}`);
        if (el) {
          observer.observe(el);
        }
      }
    });
    this.destroyRef.onDestroy(() => observer.disconnect());
  }

  scrollToSection(sectionId: string, event: Event): void {
    event.preventDefault();
    this.host.nativeElement.querySelector(`#${sectionId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    this.currentSection.set(sectionId);
  }
}
