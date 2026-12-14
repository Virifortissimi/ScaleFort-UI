import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApiService } from '../../../core/services/api.service';
import { TECH_SCHOOL_PRICE_NGN } from '../../../shared/data/tracks.data';
import { AnimateOnScrollDirective } from '../../../shared/directives/animate-on-scroll.directive';

const PREVIEW_KEY_PREFIX = 'scalefort_preview_token_';
const FEE = `NGN ${TECH_SCHOOL_PRICE_NGN.toLocaleString('en-NG')}`;

interface SampleLesson {
  number: number;
  title: string;
  duration: string;
  topics: string[];
  free: boolean;
}

interface TrackData {
  label: string;
  color: string;
  icon: string;
  subtitle: string;
  stats: { label: string; value: string }[];
  sampleLessons: SampleLesson[];
  modules: { title: string; description: string; icon: string }[];
  tools: string[];
  outcomes: string[];
  coursePath: string;
}

const TRACK_DATA: Record<string, TrackData> = {
  'frontend-development': {
    label: 'Frontend Engineering',
    color: 'rose',
    icon: '🎨',
    subtitle: 'Master React, modern JavaScript, and responsive design to build beautiful, high-performance web applications.',
    stats: [
      { label: 'Duration', value: '12 Weeks' },
      { label: 'Level', value: 'Beginner' },
      { label: 'Fee', value: FEE },
      { label: 'Format', value: 'Online, Live' },
    ],
    sampleLessons: [
      { number: 1, title: 'Introduction to Web Development', duration: '45 min', topics: ['How the web works', 'HTML document structure', 'Your first webpage'], free: true },
      { number: 2, title: 'CSS Fundamentals & Layouts', duration: '60 min', topics: ['Selectors & specificity', 'Flexbox deep-dive', 'Responsive breakpoints'], free: true },
      { number: 3, title: 'JavaScript Essentials', duration: '55 min', topics: ['Variables & data types', 'Functions & scope', 'DOM manipulation basics'], free: false },
      { number: 4, title: 'Building with React', duration: '70 min', topics: ['Components & JSX', 'State & props', 'Event handling'], free: false },
    ],
    modules: [
      { title: 'HTML5 & CSS3', description: 'Semantic markup, Flexbox, Grid, and responsive design', icon: '📄' },
      { title: 'Modern JavaScript', description: 'ES6+ features, async/await, and DOM manipulation', icon: '⚡' },
      { title: 'React Framework', description: 'Components, Hooks, Context API, and Next.js', icon: '⚛️' },
    ],
    tools: ['VS Code', 'React', 'Next.js', 'Tailwind CSS', 'Git', 'Chrome DevTools'],
    outcomes: ['Build responsive SPAs', 'Component-driven architecture', 'Performance optimization', 'Career-ready portfolio'],
    coursePath: '/courses/frontend',
  },
  'backend-development-net': {
    label: '.NET Engineering',
    color: 'violet',
    icon: '🔷',
    subtitle: 'Build enterprise-grade applications with C# and the .NET ecosystem, from APIs to full-stack solutions.',
    stats: [
      { label: 'Duration', value: '12 Weeks' },
      { label: 'Level', value: 'Beginner' },
      { label: 'Fee', value: FEE },
      { label: 'Format', value: 'Online, Live' },
    ],
    sampleLessons: [
      { number: 1, title: 'C# Language Foundations', duration: '50 min', topics: ['C# syntax & types', 'Control flow', 'Methods & parameters'], free: true },
      { number: 2, title: 'Object-Oriented C#', duration: '60 min', topics: ['Classes & interfaces', 'Inheritance & polymorphism', 'LINQ basics'], free: true },
      { number: 3, title: 'ASP.NET Core Web APIs', duration: '65 min', topics: ['Controllers & routing', 'Dependency injection', 'Middleware pipeline'], free: false },
      { number: 4, title: 'Entity Framework & Data', duration: '55 min', topics: ['DbContext & models', 'Migrations', 'CRUD operations'], free: false },
    ],
    modules: [
      { title: 'C# Fundamentals', description: 'Syntax, OOP, LINQ, and async programming', icon: '💎' },
      { title: 'ASP.NET Core', description: 'Web APIs, MVC, Razor Pages, and middleware', icon: '🏗️' },
      { title: 'Data & Cloud', description: 'Entity Framework, SQL Server, and Azure basics', icon: '☁️' },
    ],
    tools: ['Visual Studio', 'C#', '.NET 8', 'SQL Server', 'Azure', 'Git'],
    outcomes: ['Enterprise APIs', 'Database design', 'Cloud deployment', 'Full-stack .NET'],
    coursePath: '/courses/dotnet',
  },
  'coding-with-ai': {
    label: 'Coding with AI',
    color: 'green',
    icon: '🤖',
    subtitle: 'Learn to plan, build, test and ship real software with AI coding assistants and LLM APIs.',
    stats: [
      { label: 'Duration', value: '12 Weeks' },
      { label: 'Level', value: 'Beginner' },
      { label: 'Fee', value: FEE },
      { label: 'Format', value: 'Online, Live' },
    ],
    sampleLessons: [
      { number: 1, title: 'How AI Coding Assistants Work', duration: '45 min', topics: ['What an LLM is (and is not)', 'Tokens and context', 'Where assistants fail'], free: true },
      { number: 2, title: 'Your First AI-Paired Project', duration: '60 min', topics: ['Writing a clear spec', 'Iterating with the assistant', 'Reading generated code'], free: true },
      { number: 3, title: 'Testing AI-Written Code', duration: '55 min', topics: ['Unit tests first', 'Debugging with the assistant', 'Code review checklists'], free: false },
      { number: 4, title: 'Building on an LLM API', duration: '70 min', topics: ['API keys and requests', 'Prompting for structured output', 'Handling errors and cost'], free: false },
    ],
    modules: [
      { title: 'Foundations', description: 'Programming basics, Git, and reading code you did not write', icon: '🧱' },
      { title: 'AI Pair Programming', description: 'Planning, generating, refactoring and reviewing with AI', icon: '🤝' },
      { title: 'Building with LLM APIs', description: 'Tool use, retrieval, and shipping AI features safely', icon: '🚀' },
    ],
    tools: ['VS Code', 'Claude', 'GitHub Copilot', 'Python', 'JavaScript', 'Git'],
    outcomes: ['Ship projects faster with AI', 'Verify and test AI output', 'Build LLM-powered features', 'Career-ready portfolio'],
    coursePath: '/courses/coding-with-ai',
  },
};

const DEFAULT_TRACK: TrackData = {
  label: 'General',
  color: 'green',
  icon: '🎓',
  subtitle: 'Explore a guided preview of our tech curriculum and discover the path that fits your career goals.',
  stats: [
    { label: 'Duration', value: '12 Weeks' },
    { label: 'Level', value: 'Beginner' },
    { label: 'Fee', value: FEE },
    { label: 'Format', value: 'Online, Live' },
  ],
  sampleLessons: [
    { number: 1, title: 'Welcome to Tech', duration: '30 min', topics: ['The tech landscape', 'Choosing your path', 'Setting expectations'], free: true },
    { number: 2, title: 'Setting Up Your Environment', duration: '45 min', topics: ['VS Code setup', 'Terminal basics', 'Git fundamentals'], free: true },
    { number: 3, title: 'Your First Project', duration: '60 min', topics: ['Project structure', 'Writing code', 'Testing basics'], free: false },
    { number: 4, title: 'Portfolio Building', duration: '50 min', topics: ['GitHub profile', 'README writing', 'Deployment'], free: false },
  ],
  modules: [
    { title: 'Introduction', description: 'Overview of the tech landscape and our approach', icon: '👋' },
    { title: 'Getting Started', description: 'Setting up your environment and first steps', icon: '🚀' },
    { title: 'Building Projects', description: 'Hands-on practice with real-world scenarios', icon: '🔨' },
  ],
  tools: ['VS Code', 'Git', 'Terminal', 'Browser DevTools'],
  outcomes: ['Technical foundations', 'Problem-solving skills', 'Portfolio starter', 'Career roadmap'],
  coursePath: '/tech-school/courses',
};

@Component({
  selector: 'app-course-preview',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, AnimateOnScrollDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- ═══════════ HERO (compact) ═══════════ -->
    <section class="pt-16 pb-8 bg-bg-white relative overflow-hidden">
      <div class="absolute top-0 right-0 w-[500px] h-[500px] bg-green-500/5 blur-[120px] rounded-full -mr-40 -mt-40"></div>
      <div class="absolute bottom-0 left-0 w-[300px] h-[300px] bg-violet-500/5 blur-[100px] rounded-full -ml-24 -mb-24"></div>

      <div class="container-base max-w-5xl">
        <header class="text-center" appAnimateOnScroll animateVariant="blur-up">
          <p class="overline mb-3 inline-flex items-center rounded-pill border border-green-100 bg-green-50/50 px-4 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-green-600 shadow-sm">
            Free Lesson Preview
          </p>
          <h1 class="type-display text-text-primary mb-3 tracking-tight">{{ title() }}</h1>
          <p class="text-base text-text-muted max-w-xl mx-auto leading-relaxed">
            {{ trackData().subtitle }}
          </p>
        </header>

        <!-- Stats bar -->
        <div class="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3" appAnimateOnScroll animateVariant="up" [animateDelay]="100">
          @for (stat of trackData().stats; track stat.label) {
            <div class="card-base !py-3 !px-4 text-center">
              <p class="text-[10px] uppercase tracking-widest text-text-muted mb-0.5">{{ stat.label }}</p>
              <p class="text-sm font-bold text-text-primary">{{ stat.value }}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- ═══════════ SAMPLE LESSONS ═══════════ -->
    <section class="py-10 bg-bg-white">
      <div class="container-base max-w-5xl">
        <div class="flex items-center justify-between mb-6" appAnimateOnScroll animateVariant="up">
          <h2 class="type-h2 text-text-primary">Sample Lessons</h2>
          <span class="tag tag-green text-[10px]">{{ trackData().sampleLessons.length }} lessons</span>
        </div>

        <div class="space-y-3">
          @for (lesson of trackData().sampleLessons; track lesson.number; let i = $index) {
            <div
              appAnimateOnScroll
              [animateDelay]="i * 60"
              animateVariant="up"
              class="card-base !p-0 overflow-hidden group"
              [class.opacity-60]="!lesson.free && !hasAccess()"
            >
              <div class="flex items-stretch">
                <!-- Lesson number -->
                <div class="flex-shrink-0 w-14 flex items-center justify-center text-lg font-bold"
                  [class.bg-green-50]="lesson.free || hasAccess()"
                  [class.text-green-600]="lesson.free || hasAccess()"
                  [class.bg-bg-subtle]="!lesson.free && !hasAccess()"
                  [class.text-text-disabled]="!lesson.free && !hasAccess()"
                >
                  {{ lesson.number }}
                </div>

                <!-- Lesson content -->
                <div class="flex-1 px-5 py-4">
                  <div class="flex items-center gap-2 mb-1">
                    <h3 class="text-sm font-bold text-text-primary">{{ lesson.title }}</h3>
                    @if (lesson.free) {
                      <span class="text-[9px] uppercase tracking-wider font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Free</span>
                    } @else if (!hasAccess()) {
                      <span class="text-[9px] uppercase tracking-wider font-bold text-text-disabled bg-bg-subtle px-2 py-0.5 rounded-full">🔒 Locked</span>
                    }
                  </div>
                  <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
                    <span>⏱ {{ lesson.duration }}</span>
                    @for (topic of lesson.topics; track topic) {
                      <span class="flex items-center gap-1">
                        <span class="w-1 h-1 rounded-full bg-green-400"></span>
                        {{ topic }}
                      </span>
                    }
                  </div>
                </div>

                <!-- Arrow / Lock -->
                <div class="flex-shrink-0 w-12 flex items-center justify-center text-text-muted group-hover:text-green-600 transition-colors">
                  @if (lesson.free || hasAccess()) {
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
                  } @else {
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                  }
                </div>
              </div>
            </div>
          }
        </div>
      </div>
    </section>

    @if (!hasAccess()) {
      <!-- ═══════════ EMAIL GATE ═══════════ -->
      <section class="py-10 bg-bg-white">
        <div class="container-base max-w-5xl">
          <div class="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
            <!-- Left: Why unlock -->
            <div class="lg:col-span-2" appAnimateOnScroll animateVariant="left" [animateDelay]="100">
              <h2 class="type-h3 text-text-primary mb-4">Unlock All Lessons</h2>
              <p class="text-sm text-text-muted mb-5">
                Get instant access to the full preview including practical exercises, sample projects, and a starter task.
              </p>
              <div class="space-y-3">
                @for (outcome of trackData().outcomes; track outcome) {
                  <div class="flex items-center gap-2 text-sm text-text-body">
                    <span class="flex-shrink-0 w-5 h-5 bg-green-50 rounded-full flex items-center justify-center text-[10px] text-green-600 font-bold">✓</span>
                    {{ outcome }}
                  </div>
                }
              </div>
              <div class="flex flex-wrap gap-2 mt-5">
                @for (signal of trustSignals; track signal) {
                  <span class="tag tag-green !text-[10px]">{{ signal }}</span>
                }
              </div>
            </div>

            <!-- Right: Form -->
            <div class="lg:col-span-3" appAnimateOnScroll animateVariant="right" [animateDelay]="200">
              <div class="card-base border-green-100 bg-gradient-to-br from-green-50/30 to-bg-white">
                <div class="flex items-center gap-3 mb-5">
                  <div class="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-lg">
                    {{ trackData().icon }}
                  </div>
                  <div>
                    <h3 class="text-sm font-bold text-text-primary">Unlock Free Preview</h3>
                    <p class="text-xs text-text-muted">Enter your email to get instant access.</p>
                  </div>
                </div>

                <form [formGroup]="form" (ngSubmit)="unlock()" class="flex flex-col sm:flex-row gap-3" novalidate>
                  <input
                    id="preview-email"
                    formControlName="email"
                    type="email"
                    class="flex-1 px-4 py-3 rounded-[14px] border border-border-base placeholder:text-text-disabled text-sm"
                    placeholder="you@example.com"
                    aria-label="Email address"
                    [attr.aria-invalid]="form.controls.email.invalid && form.controls.email.touched"
                  />
                  <button type="submit" class="btn-primary whitespace-nowrap">
                    Unlock Preview →
                  </button>
                </form>
                @if (form.controls.email.invalid && form.controls.email.touched) {
                  <p class="text-xs text-error mt-2" role="alert">Please enter a valid email address.</p>
                }

                <p class="text-[11px] text-text-muted mt-3">
                  No payment required. We'll add you to our course-updates newsletter; unsubscribe anytime.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    } @else {
      <!-- ═══════════ UNLOCKED CONTENT ═══════════ -->
      <section class="py-10 bg-bg-white">
        <div class="container-base max-w-5xl">
          <!-- Full curriculum overview -->
          <div class="card-base mb-8" appAnimateOnScroll animateVariant="blur-up">
            <div class="flex items-center gap-2 mb-4">
              <span class="tag tag-green">✅ Preview Unlocked</span>
            </div>
            <h2 class="type-h3 text-text-primary mb-3">Full Curriculum Overview</h2>
            <p class="text-sm text-text-body mb-5">
              This preview covers the first {{ trackData().sampleLessons.length }} lessons of the {{ trackData().label }} track.
              Each module builds on the previous one to give you a solid foundation.
            </p>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              @for (mod of trackData().modules; track mod.title; let i = $index) {
                <div
                  appAnimateOnScroll
                  [animateDelay]="i * 80"
                  animateVariant="scale-up"
                  class="bg-bg-subtle rounded-xl p-4 group cursor-default"
                >
                  <div class="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center text-lg mb-3 group-hover:bg-green-100 transition-colors duration-300">
                    {{ mod.icon }}
                  </div>
                  <h3 class="text-sm font-bold text-text-primary mb-1">{{ mod.title }}</h3>
                  <p class="text-xs text-text-muted leading-relaxed">{{ mod.description }}</p>
                </div>
              }
            </div>
          </div>

          <!-- Tools -->
          <div class="flex flex-wrap items-center justify-center gap-2 mb-8" appAnimateOnScroll animateVariant="up">
            <span class="text-xs font-medium text-text-muted mr-2">Tools you'll use:</span>
            @for (tool of trackData().tools; track tool) {
              <span class="tag !text-[11px]">{{ tool }}</span>
            }
          </div>
        </div>
      </section>
    }

    <!-- ═══════════ PROGRAMME BENEFITS ═══════════ -->
    <section class="py-10 bg-bg-subtle/50">
      <div class="container-base max-w-5xl">
        <div class="text-center mb-8" appAnimateOnScroll animateVariant="up">
          <p class="overline mb-1">Programme Benefits</p>
          <h2 class="type-h2 text-text-primary tracking-tight">What You Get With ScaleFort</h2>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          @for (benefit of benefits; track benefit.title; let i = $index) {
            <div
              appAnimateOnScroll
              [animateDelay]="i * 60"
              animateVariant="up"
              class="card-base text-center group cursor-default !py-5"
            >
              <div class="w-10 h-10 bg-bg-subtle rounded-lg flex items-center justify-center text-lg mx-auto mb-3 group-hover:bg-green-50 transition-colors duration-300">
                {{ benefit.icon }}
              </div>
              <h3 class="text-xs font-bold text-text-primary mb-1">{{ benefit.title }}</h3>
              <p class="text-[11px] text-text-muted leading-relaxed">{{ benefit.subtitle }}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- ═══════════ BOTTOM CTA ═══════════ -->
    <section class="py-10 bg-bg-white">
      <div class="container-base max-w-3xl">
        <div
          appAnimateOnScroll
          animateVariant="blur-up"
          class="card-base bg-gradient-to-br from-green-50 to-bg-white border-green-100 text-center py-10"
        >
          <h2 class="type-h3 text-text-primary mb-2">Ready to Start Learning?</h2>
          <p class="text-sm text-text-muted mb-6 max-w-md mx-auto">
            The preview is just the beginning. Apply now to join our next cohort and get the full programme experience.
          </p>
          <div class="flex flex-wrap items-center justify-center gap-3">
            <a routerLink="/tech-school/apply" [queryParams]="applyParams()" class="btn-primary no-underline">Apply Now</a>
            <a [routerLink]="trackData().coursePath" class="btn-secondary no-underline">View Full Course</a>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class CoursePreviewComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  private readonly destroyRef = inject(DestroyRef);

  readonly track = signal('general');
  readonly hasAccess = signal(false);

  readonly form = this.fb.nonNullable.group({
    email: this.fb.nonNullable.control('', {
      validators: [Validators.required, Validators.email],
    }),
  });

  readonly trackData = computed(() => TRACK_DATA[this.track()] ?? DEFAULT_TRACK);
  readonly title = computed(() => `Preview: ${this.trackData().label}`);
  readonly applyParams = computed(() => {
    const label = this.trackData().label;
    return label === DEFAULT_TRACK.label ? {} : { track: label };
  });

  readonly trustSignals = ['100% Free', 'No Credit Card', 'Instant Access', 'Self-Paced'];

  readonly benefits = [
    { icon: '👨‍🏫', title: 'Live Mentorship', subtitle: 'Weekly sessions with industry mentors.' },
    { icon: '🛠️', title: 'Hands-On Projects', subtitle: 'Build real-world applications.' },
    { icon: '🎯', title: 'Career Support', subtitle: 'CV review & interview prep.' },
    { icon: '🤝', title: 'Community', subtitle: 'Network of African tech professionals.' },
  ];

  constructor() {
    // paramMap (not snapshot) so moving between previews updates the page.
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const track = params.get('track') ?? 'general';
      this.track.set(track);
      this.hasAccess.set(this.readAccess(track));
    });
  }

  unlock(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const email = this.form.controls.email.value.trim();
    // Subscribe them to course updates (as the form promises); preview access does not wait on the API.
    this.api.submitNewsletter({ email }).subscribe({ error: () => undefined });
    try {
      localStorage.setItem(`${PREVIEW_KEY_PREFIX}${this.track()}`, String(Date.now()));
    } catch {
      // Storage unavailable (private mode): access still granted for this visit.
    }
    this.hasAccess.set(true);
  }

  private readAccess(track: string): boolean {
    try {
      return Boolean(localStorage.getItem(`${PREVIEW_KEY_PREFIX}${track}`));
    } catch {
      return false;
    }
  }
}
