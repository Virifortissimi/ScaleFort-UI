import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgClass } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  TECH_SCHOOL_DURATION,
  TECH_SCHOOL_PRICE_NGN,
  TECH_SCHOOL_START_LABEL,
  TechSchoolTrack,
} from '../data/tracks.data';

/**
 * Flat Tech School track card: a solid block in the track's colour, then what you
 * learn, the key facts and the two actions. Used on the home page and /tech-school.
 */
@Component({
  selector: 'app-track-card',
  standalone: true,
  imports: [NgClass, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (track(); as t) {
      <article class="tc">
        <a [routerLink]="t.detailLink" class="tc__head no-underline" [ngClass]="'tc__head--' + t.tone">
          <span class="tc__num">Track {{ t.number }}@if (t.slug === 'coding-with-ai') { · New for 2027 }</span>
          <h3 class="tc__title">{{ t.title }}</h3>
          <span class="tc__tags">{{ t.tags.join(' · ') }}</span>
          <span class="tc__arrow" aria-hidden="true">↗</span>
        </a>

        <div class="tc__body">
          <p class="tc__lead">{{ t.body }}</p>

          @if (!compact()) {
            <p class="tc__sub">What you'll learn</p>
            <ul class="tc__learn">
              @for (item of t.learn; track item) {
                <li>{{ item }}</li>
              }
            </ul>
          }

          <dl class="tc__facts">
            <div><dt>Starts</dt><dd>{{ start }}</dd></div>
            <div><dt>Duration</dt><dd>{{ duration }}</dd></div>
            <div><dt>Tuition + VAT</dt><dd>{{ price }}</dd></div>
          </dl>

          <div class="tc__actions">
            <a routerLink="/tech-school/apply" [queryParams]="{ track: t.title }" class="btn-primary btn-sm no-underline">Apply now</a>
            <a [routerLink]="t.detailLink" class="tc__link no-underline">Curriculum <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </article>
    }
  `,
  styles: [`
    :host { display: block; height: 100%; }
    .tc {
      display: flex; flex-direction: column; height: 100%;
      border: 1px solid var(--border-subtle); border-radius: 1.5rem; background: var(--surface-base); overflow: hidden;
    }
    .tc__head {
      position: relative; display: flex; flex-direction: column; gap: 0.4rem;
      min-height: 10.5rem; padding: 1.4rem 1.5rem; justify-content: flex-end;
      transition: padding 200ms ease;
    }
    .tc__head:hover .tc__arrow { transform: translate(2px, -2px); }
    .tc__head:focus-visible { outline: 2px solid var(--ink-primary); outline-offset: -4px; }
    .tc__head--amber { background: #fbbf24; color: #0a0a0a; }
    .tc__head--green { background: var(--green-500); color: #0a0a0a; }
    .tc__head--rose { background: #e11d48; color: #ffffff; }
    .tc__num { position: absolute; top: 1.3rem; left: 1.5rem; font-size: 0.74rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; opacity: 0.8; }
    .tc__arrow { position: absolute; top: 1.15rem; right: 1.3rem; font-size: 1.2rem; transition: transform 200ms ease; }
    .tc__title {
      margin: 0; font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-size: 1.75rem; font-weight: 800;
      line-height: 1.05; letter-spacing: -0.03em; color: inherit;
    }
    .tc__tags { font-size: 0.82rem; font-weight: 600; opacity: 0.8; }

    .tc__body { display: flex; flex-direction: column; flex: 1; padding: 1.4rem 1.5rem 1.5rem; }
    .tc__lead { margin: 0; color: var(--ink-secondary); line-height: 1.55; }
    .tc__sub { margin: 1.25rem 0 0.6rem; font-size: 0.74rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--ink-tertiary); }
    .tc__learn { margin: 0; padding: 0; list-style: none; display: grid; gap: 0.5rem; }
    .tc__learn li { position: relative; padding-left: 1.4rem; font-size: 0.92rem; color: var(--ink-primary); }
    .tc__learn li::before {
      content: '✓'; position: absolute; left: 0; top: 0; font-size: 0.8rem; font-weight: 800; color: var(--green-600);
    }
    :host-context(.dark) .tc__learn li::before { color: #5ee49a; }

    .tc__facts {
      display: grid; grid-template-columns: repeat(3, auto); justify-content: space-between; gap: 0.75rem;
      margin: auto 0 0; padding-top: 1.25rem; border-top: 1px solid var(--border-subtle);
    }
    .tc__body > .tc__lead + .tc__facts, .tc__learn + .tc__facts { margin-top: 1.5rem; }
    .tc__facts dt { font-size: 0.75rem; color: var(--ink-tertiary); }
    .tc__facts dd { margin: 0.15rem 0 0; font-size: 0.9rem; font-weight: 700; color: var(--ink-primary); white-space: nowrap; }

    .tc__actions { display: flex; align-items: center; gap: 1.1rem; margin-top: 1.25rem; }
    .tc__link { font-size: 0.9rem; font-weight: 700; color: var(--ink-primary); }
    .tc__link:hover { text-decoration: underline; }

    @media (max-width: 380px) {
      .tc__facts { grid-template-columns: 1fr 1fr; }
    }
    @media (prefers-reduced-motion: reduce) { .tc__arrow { transition: none; } }
  `],
})
export class TrackCardComponent {
  readonly track = input.required<TechSchoolTrack>();
  /** Home page variant: no "What you'll learn" list. */
  readonly compact = input(false);

  readonly start = TECH_SCHOOL_START_LABEL.replace('February', 'Feb');
  readonly duration = TECH_SCHOOL_DURATION;
  readonly price = `NGN ${TECH_SCHOOL_PRICE_NGN.toLocaleString('en-NG')}`;
}
