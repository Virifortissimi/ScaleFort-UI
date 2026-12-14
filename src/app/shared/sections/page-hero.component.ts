import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgClass } from '@angular/common';
import { RouterLink } from '@angular/router';

export interface PageHeroAction {
  label: string;
  /** Router link. Use `href` instead for files such as PDFs. */
  link?: string;
  href?: string;
  /** File name for `href` downloads. */
  download?: string;
  queryParams?: Record<string, string>;
  /** In-page anchor, used with `link`. */
  fragment?: string;
}

export interface PageHeroTile {
  label: string;
  title: string;
  body?: string;
  tone: 'green' | 'ink' | 'amber' | 'rose' | 'light';
  /** Spans both columns of the tile grid. */
  wide?: boolean;
  link?: string;
  fragment?: string;
}

/**
 * Flat hero for the pillar pages (Tech School, IT Services, Corporate Training).
 * Same language as the home hero: headline and actions on the left, solid tiles on
 * the right. No gradients, glows or coloured shadows.
 */
@Component({
  selector: 'app-page-hero',
  standalone: true,
  imports: [NgClass, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="ph">
      <div class="container-base ph__layout">
        <div>
          <p class="ph__eyebrow"><span class="ph__dot" [ngClass]="'ph__dot--' + accent()" aria-hidden="true"></span>{{ eyebrow() }}</p>
          <h1 class="ph__title">
            {{ title() }}
            @if (accentText()) {
              <span class="ph__accent" [ngClass]="'ph__accent--' + accent()">{{ accentText() }}</span>
            }
          </h1>
          <p class="ph__lead">{{ lead() }}</p>

          <div class="ph__actions">
            <a [routerLink]="primary().link" [queryParams]="primary().queryParams" [fragment]="primary().fragment" class="btn-primary btn-lg no-underline">{{ primary().label }}</a>
            @if (secondary(); as s) {
              @if (s.href) {
                <a [href]="s.href" [attr.download]="s.download || null" class="btn-secondary btn-lg no-underline">{{ s.label }}</a>
              } @else {
                <a [routerLink]="s.link" [queryParams]="s.queryParams" [fragment]="s.fragment" class="btn-secondary btn-lg no-underline">{{ s.label }}</a>
              }
            }
          </div>

          @if (facts().length) {
            <ul class="ph__facts" aria-label="At a glance">
              @for (fact of facts(); track fact) {
                <li>{{ fact }}</li>
              }
            </ul>
          }
        </div>

        <div class="ph__tiles">
          @for (tile of tiles(); track tile.title) {
            @if (tile.link || tile.fragment) {
              <a
                [routerLink]="tile.link ?? []"
                [fragment]="tile.fragment"
                class="ph__tile no-underline"
                [ngClass]="['ph__tile--' + tile.tone, tile.wide ? 'ph__tile--wide' : '']"
              >
                <span class="ph__label">{{ tile.label }}</span>
                <span>
                  <span class="ph__ttitle">{{ tile.title }}</span>
                  @if (tile.body) { <span class="ph__tbody">{{ tile.body }}</span> }
                </span>
                <span class="ph__arrow" aria-hidden="true">↗</span>
              </a>
            } @else {
              <div class="ph__tile" [ngClass]="['ph__tile--' + tile.tone, tile.wide ? 'ph__tile--wide' : '']">
                <span class="ph__label">{{ tile.label }}</span>
                <span>
                  <span class="ph__ttitle">{{ tile.title }}</span>
                  @if (tile.body) { <span class="ph__tbody">{{ tile.body }}</span> }
                </span>
              </div>
            }
          }
        </div>
      </div>
    </section>
  `,
  styles: [`
    :host { display: block; }
    .ph { padding-block: 120px 72px; }
    .ph__layout {
      display: grid;
      grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
      align-items: center;
      gap: clamp(2.5rem, 5vw, 5rem);
    }
    .ph__eyebrow {
      display: inline-flex; align-items: center; gap: 0.55rem; margin: 0 0 1.4rem;
      padding: 0.42rem 0.9rem; border: 1px solid var(--border-default); border-radius: 999px;
      font-size: 0.85rem; font-weight: 600; color: var(--ink-secondary);
    }
    .ph__dot { width: 0.5rem; height: 0.5rem; border-radius: 999px; flex: none; }
    .ph__dot--green { background: var(--green-500); }
    .ph__dot--amber { background: var(--amber-500, #f59e0b); }
    .ph__dot--rose { background: var(--rose-500, #f43f5e); }
    .ph__title {
      margin: 0; font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-weight: 800;
      font-size: clamp(2.6rem, 5vw, 4.25rem); line-height: 0.98; letter-spacing: -0.045em; color: var(--ink-primary);
    }
    .ph__accent { display: block; }
    .ph__accent--green { color: var(--green-600); }
    .ph__accent--amber { color: var(--amber-600, #d97706); }
    .ph__accent--rose { color: var(--rose-600, #e11d48); }
    :host-context(.dark) .ph__accent--green { color: #5ee49a; }
    :host-context(.dark) .ph__accent--amber { color: #fbbf24; }
    :host-context(.dark) .ph__accent--rose { color: #fb7185; }
    .ph__lead { max-width: 34rem; margin: 1.4rem 0 0; font-size: clamp(1.05rem, 1.2vw, 1.2rem); line-height: 1.6; color: var(--ink-secondary); }
    .ph__actions { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 2rem; }
    .ph__facts { display: flex; flex-wrap: wrap; gap: 0.5rem; margin: 1.75rem 0 0; padding: 0; list-style: none; }
    .ph__facts li {
      padding: 0.35rem 0.8rem; border-radius: 999px; background: var(--surface-subtle);
      font-size: 0.82rem; font-weight: 600; color: var(--ink-primary);
    }

    .ph__tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
    .ph__tile {
      position: relative; display: flex; flex-direction: column; justify-content: space-between; gap: 1.4rem;
      min-height: 9.5rem; padding: 1.35rem; border-radius: 1.5rem; border: 1px solid transparent;
      transition: transform 220ms var(--ease-snap), border-color 220ms ease;
    }
    .ph__tile--wide { grid-column: span 2; min-height: 8rem; }
    a.ph__tile:hover { transform: translateY(-3px); }
    a.ph__tile:hover .ph__arrow { transform: translate(2px, -2px); }
    a.ph__tile:focus-visible { outline: 2px solid var(--green-500); outline-offset: 3px; }
    .ph__tile--green { background: var(--green-500); color: #0a0a0a; }
    .ph__tile--amber { background: #fbbf24; color: #0a0a0a; }
    .ph__tile--rose { background: #e11d48; color: #ffffff; }
    .ph__tile--ink { background: var(--ink-primary); color: var(--surface-base); }
    .ph__tile--light { background: var(--surface-raised); border-color: var(--border-subtle); color: var(--ink-primary); }
    .ph__label { font-size: 0.74rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; opacity: 0.75; padding-right: 1.5rem; }
    .ph__ttitle {
      display: block; font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif;
      font-size: clamp(1.15rem, 1.45vw, 1.4rem); font-weight: 700; line-height: 1.15; letter-spacing: -0.02em;
    }
    .ph__tbody { display: block; margin-top: 0.35rem; font-size: 0.88rem; line-height: 1.45; opacity: 0.8; }
    .ph__arrow { position: absolute; top: 1.1rem; right: 1.2rem; font-size: 1.15rem; line-height: 1; transition: transform 220ms var(--ease-snap); }

    @media (max-width: 1100px) {
      .ph__layout { grid-template-columns: 1fr; }
      .ph__tiles { max-width: 44rem; }
    }
    @media (max-width: 640px) {
      .ph { padding-block: 104px 56px; }
      .ph__actions { flex-direction: column; }
      .ph__tile { min-height: 8.5rem; padding: 1.1rem; border-radius: 1.25rem; }
      .ph__ttitle { font-size: 1.05rem; }
    }
    @media (prefers-reduced-motion: reduce) {
      .ph__tile, .ph__arrow { transition: none; }
      a.ph__tile:hover { transform: none; }
    }
  `],
})
export class PageHeroComponent {
  readonly eyebrow = input.required<string>();
  readonly title = input.required<string>();
  readonly accentText = input<string>('');
  readonly accent = input<'green' | 'amber' | 'rose'>('green');
  readonly lead = input.required<string>();
  readonly primary = input.required<PageHeroAction>();
  readonly secondary = input<PageHeroAction | null>(null);
  readonly facts = input<readonly string[]>([]);
  readonly tiles = input<readonly PageHeroTile[]>([]);
}
