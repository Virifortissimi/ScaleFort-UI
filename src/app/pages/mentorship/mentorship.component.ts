import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgClass } from '@angular/common';
import {
  CtaBandComponent,
  PageHeroComponent,
  type PageHeroTile,
  SectionHeadComponent,
  TimelineComponent,
} from '../../shared/sections';
import { ProcessStep } from '../../shared/data/process.data';

interface MentorshipFormat {
  title: string;
  body: string;
  points: readonly string[];
  tone: 'green' | 'ink' | 'amber';
}

@Component({
  selector: 'app-mentorship',
  standalone: true,
  imports: [NgClass, CtaBandComponent, PageHeroComponent, SectionHeadComponent, TimelineComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-hero
      eyebrow="Mentorship"
      title="Grow faster with"
      accentText="the right mentor."
      lead="Learn from working engineers. One-to-one guidance, small group sessions and curated materials help you move from learning to shipping real work."
      [primary]="{ label: 'Start your journey', link: '/tech-school/apply' }"
      [secondary]="{ label: 'Talk to a mentor advisor', link: '/contact' }"
      [facts]="facts"
      [tiles]="tiles"
    />

    <section class="section bg-surface-subtle" id="formats">
      <div class="container-base">
        <app-section-head
          eyebrow="How mentorship works"
          title="Three ways to learn from people who have done it"
          lead="Every Scalefort learner gets all three, from the first class to the job search."
        />
        <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
          @for (format of formats; track format.title) {
            <article class="mf">
              <span class="mf__bar" [ngClass]="'mf__bar--' + format.tone" aria-hidden="true"></span>
              <h3 class="mf__title">{{ format.title }}</h3>
              <p class="mf__body">{{ format.body }}</p>
              <ul class="mf__points">
                @for (point of format.points; track point) { <li>{{ point }}</li> }
              </ul>
            </article>
          }
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container-base">
        <app-section-head eyebrow="Your journey" title="From first class to first job" lead="Mentorship runs through all 6 months of the Tech School programme, and beyond." />
        <app-timeline [steps]="steps" />
      </div>
    </section>

    <section class="section bg-surface-subtle">
      <div class="container-base grid grid-cols-1 items-start gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <app-section-head eyebrow="What mentors help with" title="Practical help, not motivational talks" lead="Bring real questions. Leave with a clear next step." />
        <ul class="mh">
          @for (item of helpWith; track item.title) {
            <li>
              <strong>{{ item.title }}</strong>
              <span>{{ item.body }}</span>
            </li>
          }
        </ul>
      </div>
    </section>

    <app-cta-band
      eyebrow="Next cohort starts 6 February 2027"
      title="Get a mentor in your corner."
      body="Mentorship comes with every Tech School track. Apply with one short form, or talk to our team first."
      [primary]="{ label: 'Apply now', link: '/tech-school/apply' }"
      bookCall="Talk to a mentor advisor"
    />
  `,
  styles: [`
    :host { display: block; }
    .mf { display: flex; flex-direction: column; padding: 1.6rem; border: 1px solid var(--border-subtle); border-radius: 1.5rem; background: var(--surface-base); }
    .mf__bar { width: 2.5rem; height: 0.4rem; border-radius: 999px; margin-bottom: 1.25rem; }
    .mf__bar--green { background: var(--green-500); }
    .mf__bar--ink { background: var(--ink-primary); }
    .mf__bar--amber { background: #fbbf24; }
    .mf__title { margin: 0; font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-size: 1.4rem; font-weight: 800; letter-spacing: -0.02em; color: var(--ink-primary); }
    .mf__body { margin: 0.6rem 0 1.25rem; color: var(--ink-secondary); line-height: 1.55; }
    .mf__points { margin: auto 0 0; padding: 1.1rem 0 0; list-style: none; display: grid; gap: 0.5rem; border-top: 1px solid var(--border-subtle); }
    .mf__points li { position: relative; padding-left: 1.4rem; font-size: 0.92rem; color: var(--ink-primary); }
    .mf__points li::before { content: '✓'; position: absolute; left: 0; font-weight: 800; color: var(--green-600); }
    :host-context(.dark) .mf__points li::before { color: #5ee49a; }

    .mh { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; margin: 0; padding: 0; list-style: none; }
    .mh li { display: flex; flex-direction: column; gap: 0.35rem; padding: 1.25rem; border-radius: 1.1rem; background: var(--surface-base); border: 1px solid var(--border-subtle); }
    .mh strong { font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-size: 1.1rem; font-weight: 700; letter-spacing: -0.01em; color: var(--ink-primary); }
    .mh span { font-size: 0.9rem; line-height: 1.5; color: var(--ink-secondary); }
    @media (max-width: 640px) { .mh { grid-template-columns: 1fr; } }
  `],
})
export class MentorshipComponent {
  readonly facts: readonly string[] = ['Working engineers as mentors', 'Included in every Tech School track', '100% remote'];

  readonly tiles: readonly PageHeroTile[] = [
    { label: 'One-to-one', title: 'Personal guidance for your goals', tone: 'green', fragment: 'formats' },
    { label: 'Group sessions', title: 'Learn with peers each week', tone: 'ink', fragment: 'formats' },
    { label: 'Included in every track', title: '.NET Engineering, Frontend Engineering and Coding with AI', body: 'Mentorship runs through training, internship and job search.', tone: 'amber', wide: true, link: '/tech-school' },
  ];

  readonly formats: readonly MentorshipFormat[] = [
    {
      title: '1:1 mentorship',
      body: 'Personal guidance from an industry practitioner, tailored to your track and career goals.',
      points: ['Regular check-ins', 'Code and portfolio reviews', 'A plan for your next step'],
      tone: 'green',
    },
    {
      title: 'Group sessions',
      body: 'Small, structured sessions where you learn alongside peers and solve real problems together.',
      points: ['Live Q&A and walkthroughs', 'Peer code reviews', 'Team project practice'],
      tone: 'ink',
    },
    {
      title: 'Curated materials',
      body: 'Hand-picked guides, exercises and references so you always know what to study next.',
      points: ['Track-specific reading lists', 'Practice exercises', 'Interview preparation packs'],
      tone: 'amber',
    },
  ];

  readonly steps: readonly ProcessStep[] = [
    { title: 'Choose your track', body: 'Pick .NET Engineering, Frontend Engineering or Coding with AI and apply with one short form.' },
    { title: 'Train for 3 months', body: 'Live classes and weekly projects, with mentors reviewing your work and answering questions.' },
    { title: 'Intern for 3 months', body: 'Ship features on real systems with a team, guided by your mentor, and build your portfolio.' },
    { title: 'Launch your career', body: 'CV reviews, mock interviews and introductions to hiring teams as you start your job search.' },
  ];

  readonly helpWith: readonly { title: string; body: string }[] = [
    { title: 'Code reviews', body: 'Feedback on real pull requests so you learn how teams work.' },
    { title: 'Portfolio and CV', body: 'Turn your projects into a portfolio that hiring managers read.' },
    { title: 'Interview practice', body: 'Mock technical and behavioural interviews with honest feedback.' },
    { title: 'Career planning', body: 'Choose roles, companies and a learning path that fit your goals.' },
    { title: 'Technical decisions', body: 'Talk through architecture, tools and trade-offs on your projects.' },
    { title: 'Staying unblocked', body: 'Get past the bug or concept that has had you stuck for days.' },
  ];
}
