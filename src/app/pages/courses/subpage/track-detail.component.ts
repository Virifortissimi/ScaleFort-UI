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
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { CtaBandComponent } from '../../../shared/sections';
import {
  TECH_SCHOOL_DURATION,
  TECH_SCHOOL_PRICE_NGN,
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
  imports: [RouterLink, CtaBandComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (track(); as t) {
      <section class="section text-center !pb-12">
        <div class="container-base max-w-4xl">
          <p class="overline mb-4">Tech School track</p>
          <h1 class="type-display text-ink m-0">{{ t.headline }}</h1>
          <p class="type-body-l text-ink-soft mx-auto mt-6 max-w-2xl">{{ t.body }}</p>
          <ul class="mt-6 flex flex-wrap justify-center gap-2 p-0" aria-label="Track facts">
            <li class="list-none rounded-pill border border-line px-4 py-1 text-sm text-ink-soft">{{ duration }} per phase</li>
            <li class="list-none rounded-pill border border-line px-4 py-1 text-sm text-ink-soft">100% remote</li>
            <li class="list-none rounded-pill border border-line px-4 py-1 text-sm text-ink-soft">{{ price }}</li>
          </ul>
        </div>
      </section>

      <nav class="sticky top-[68px] z-10 border-y border-line bg-surface/90 backdrop-blur" aria-label="On this page">
        <div class="container-base flex max-w-5xl flex-col items-center justify-between gap-3 py-3 md:flex-row">
          <ul class="flex flex-wrap gap-1 p-0">
            @for (section of sections; track section.id) {
              <li class="list-none">
                <a
                  [href]="'#' + section.id"
                  (click)="scrollToSection(section.id, $event)"
                  class="block rounded-lg px-3 py-2 text-sm font-medium no-underline transition-colors"
                  [class.text-ink]="currentSection() === section.id"
                  [class.bg-surface-subtle]="currentSection() === section.id"
                  [class.text-ink-soft]="currentSection() !== section.id"
                  [attr.aria-current]="currentSection() === section.id ? 'true' : null"
                >{{ section.title }}</a>
              </li>
            }
          </ul>
          <a routerLink="/tech-school/apply" [queryParams]="{ track: t.title }" class="btn-primary btn-sm no-underline">Apply now</a>
        </div>
      </nav>

      <section id="overview" class="section scroll-mt-32">
        <div class="container-base grid max-w-6xl items-center gap-10 md:grid-cols-2">
          <div>
            <h2 class="type-h2 text-ink m-0">Overview</h2>
            <p class="type-body-l text-ink-soft mt-4">{{ t.overview }}</p>
            <h3 class="mt-8 font-semibold text-ink">What you'll learn</h3>
            <ul class="mt-3 space-y-2 p-0">
              @for (item of t.learn; track item) {
                <li class="flex list-none items-start gap-2 text-ink-soft">
                  <svg class="mt-1 h-5 w-5 flex-none text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                  </svg>
                  {{ item }}
                </li>
              }
            </ul>
          </div>
          <img [src]="t.image" [alt]="t.imageAlt" width="960" height="640" class="h-auto w-full rounded-card" loading="lazy" decoding="async" />
        </div>
      </section>

      <section id="outline" class="section scroll-mt-32 bg-surface-subtle">
        <div class="container-base max-w-6xl">
          <h2 class="type-h2 text-ink m-0 text-center">Course modules</h2>
          <ol class="mt-10 grid gap-5 p-0 md:grid-cols-2">
            @for (module of t.modules; track module.title; let i = $index) {
              <li class="flex list-none gap-4 rounded-card border border-line bg-surface-raised p-6">
                <span class="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-surface-subtle font-mono text-sm font-semibold text-ink">{{ i + 1 }}</span>
                <div>
                  <h3 class="m-0 text-lg font-semibold text-ink">{{ module.title }}</h3>
                  <p class="mt-1 text-ink-soft">{{ module.body }}</p>
                </div>
              </li>
            }
          </ol>
        </div>
      </section>

      <section id="requirements" class="section scroll-mt-32">
        <div class="container-base grid max-w-6xl gap-10 md:grid-cols-2">
          <div>
            <h2 class="type-h2 text-ink m-0">Requirements</h2>
            <ul class="mt-6 space-y-3 p-0">
              @for (item of t.prerequisites; track item) {
                <li class="list-none rounded-xl border border-line px-5 py-3 text-ink-soft">{{ item }}</li>
              }
            </ul>
          </div>
          <div id="careers" class="scroll-mt-32">
            <h2 class="type-h2 text-ink m-0">Career paths</h2>
            <ul class="mt-6 grid gap-3 p-0 sm:grid-cols-2">
              @for (role of t.roles; track role) {
                <li class="list-none rounded-xl border border-line px-5 py-3 font-medium text-ink">{{ role }}</li>
              }
            </ul>
          </div>
        </div>
      </section>

      <section id="cost" class="section scroll-mt-32 bg-surface-subtle">
        <div class="container-base max-w-3xl text-center">
          <h2 class="type-h2 text-ink m-0">Cost</h2>
          <p class="type-body-l text-ink-soft mt-4">
            {{ price }} for the 3-month training phase, followed by a 3-month internship. The next cohort starts on 6 February 2027. Pay in full, in instalments, or
            secure your slot with a deposit when you apply.
          </p>
          <div class="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a routerLink="/tech-school/apply" [queryParams]="{ track: t.title }" class="btn-primary btn-lg no-underline">Apply for this track</a>
            <a routerLink="/faq" class="btn-secondary btn-lg no-underline">Payment FAQs</a>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container-base max-w-6xl">
          <h2 class="type-h3 text-ink m-0">Other tracks</h2>
          <div class="mt-6 grid gap-4 sm:grid-cols-2">
            @for (other of otherTracks(); track other.slug) {
              <a [routerLink]="other.detailLink" class="block rounded-card border border-line p-5 no-underline transition hover:border-line-strong">
                <span class="block font-semibold text-ink">{{ other.title }}</span>
                <span class="mt-1 block text-sm text-ink-soft">{{ other.body }}</span>
              </a>
            }
          </div>
        </div>
      </section>

      <app-cta-band
        eyebrow="Ready when you are"
        [title]="'Start your ' + t.title + ' journey.'"
        body="Apply with one short form. Our admissions team responds within 24-48 hours."
        [primary]="{ label: 'Apply for this track', link: '/tech-school/apply', queryParams: { track: t.title } }"
        [secondary]="{ label: 'Compare all tracks', link: '/tech-school/courses' }"
      />
    }
  `,
  styles: [
    `
      :host {
        display: block;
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
  readonly sections = [
    { id: 'overview', title: 'Overview' },
    { id: 'outline', title: 'Modules' },
    { id: 'requirements', title: 'Requirements' },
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
