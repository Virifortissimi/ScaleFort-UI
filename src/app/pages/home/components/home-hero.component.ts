import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnimateOnScrollDirective } from '../../../shared/directives/animate-on-scroll.directive';
import { SITE_STATS } from '../../../shared/data/site-stats.data';

/**
 * Home hero: headline and actions on the left, a flat "bento" grid on the right
 * with the photo and one solid tile per business pillar. No gradients, glows or
 * coloured shadows: colour comes from solid brand fills and 1px borders.
 */
@Component({
  selector: 'app-home-hero',
  standalone: true,
  imports: [RouterLink, AnimateOnScrollDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="hero">
      <div class="container-base hero__layout">
        <div class="hero__content">
          <p appAnimateOnScroll [animateDelay]="60" class="hero__eyebrow">
            <span class="hero__dot" aria-hidden="true"></span>
            Training · Software · Teams — from Lagos, for Africa
          </p>

          <h1 appAnimateOnScroll [animateDelay]="120" class="hero__title">
            Africa's Complete <span class="hero__accent">Tech Company</span>
          </h1>

          <p appAnimateOnScroll [animateDelay]="180" class="hero__copy">
            We train your developers, build your digital products, and upskill your enterprise teams.
          </p>

          <div appAnimateOnScroll [animateDelay]="240" class="hero__actions">
            <a routerLink="/tech-school/apply" class="btn-primary btn-lg no-underline">Start Your Tech Career</a>
            <a routerLink="/it-services/quote" class="btn-secondary btn-lg no-underline">Build My Product</a>
            <a routerLink="/corporate-training/apply" class="hero__link no-underline">Train My Team <span aria-hidden="true">→</span></a>
          </div>

          <dl appAnimateOnScroll [animateDelay]="300" class="hero__proof">
            @for (item of proof; track item.label) {
              <div>
                <dt>{{ item.label }}</dt>
                <dd>{{ item.value }}{{ item.suffix }}</dd>
              </div>
            }
          </dl>
        </div>

        <div appAnimateOnScroll [animateDelay]="200" class="bento" aria-label="What we do">
          <figure class="tile tile--photo">
            <picture>
              <source
                type="image/webp"
                srcset="assets/images/home/hero-laptop-lady-v2-640.webp 640w, assets/images/home/hero-laptop-lady-v2-1280.webp 1280w"
                sizes="(max-width: 1024px) 92vw, 46vw"
              />
              <img
                src="assets/images/home/hero-laptop-lady-v2.png"
                alt="Professional woman working on a laptop in a modern tech workspace"
                width="1728"
                height="910"
                fetchpriority="high"
                decoding="async"
              />
            </picture>
            <figcaption class="tile__chip">
              <span class="hero__dot" aria-hidden="true"></span>
              2027 cohorts · 100% remote
            </figcaption>
          </figure>

          <a routerLink="/tech-school" class="tile tile--school no-underline">
            <span class="tile__label">Tech School</span>
            <span class="tile__title">3 tracks. 12 weeks. <span class="nowrap">Job&#8209;ready.</span></span>
            <span class="tile__arrow" aria-hidden="true">↗</span>
          </a>

          <a routerLink="/it-services" class="tile tile--build no-underline">
            <span class="tile__label">IT Services</span>
            <span class="tile__title">Web, mobile and cloud products, built.</span>
            <span class="tile__arrow" aria-hidden="true">↗</span>
          </a>

          <a routerLink="/corporate-training" class="tile tile--teams no-underline">
            <span class="tile__mark" aria-hidden="true"></span>
            <span>
              <span class="tile__label">Corporate Training</span>
              <span class="tile__title">Upskill teams of 5 to 100+, on-site or virtual.</span>
            </span>
            <span class="tile__arrow" aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  `,
  styles: [`
    :host { display: block; }

    .hero {
      padding-block: 112px 64px;
    }

    .hero__layout {
      display: grid;
      grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
      align-items: center;
      gap: clamp(2.5rem, 5vw, 5rem);
    }

    /* ---- Left column ---- */
    .hero__eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 0.6rem;
      margin: 0 0 1.5rem;
      padding: 0.45rem 0.95rem;
      border: 1px solid var(--border-default);
      border-radius: 999px;
      font-size: 0.85rem;
      font-weight: 500;
      color: var(--ink-secondary);
    }

    .hero__dot {
      width: 0.5rem;
      height: 0.5rem;
      border-radius: 999px;
      background: var(--green-500);
      flex: none;
    }

    .hero__title {
      margin: 0;
      font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif;
      font-size: clamp(2.75rem, 5vw, 4.4rem);
      font-weight: 800;
      line-height: 0.96;
      letter-spacing: -0.045em;
      color: var(--ink-primary);
    }

    .hero__accent {
      display: block;
      color: var(--green-600);
    }

    .hero__copy {
      max-width: 34rem;
      margin: 1.5rem 0 0;
      font-size: clamp(1.05rem, 1.2vw, 1.25rem);
      line-height: 1.6;
      color: var(--ink-secondary);
    }

    .hero__actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.75rem 1rem;
      margin-top: 2.25rem;
    }

    .hero__link {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      margin-left: 0.5rem;
      font-weight: 600;
      color: var(--ink-primary);
      transition: gap 180ms var(--ease-snap);
    }

    .hero__link:hover { gap: 0.7rem; }

    .hero__proof {
      display: grid;
      grid-template-columns: repeat(3, auto);
      justify-content: start;
      gap: 0 2.75rem;
      margin: 2.25rem 0 0;
      padding-top: 1.25rem;
      border-top: 1px solid var(--border-subtle);
    }

    .hero__proof div { display: flex; flex-direction: column-reverse; gap: 0.25rem; }

    .hero__proof dd {
      margin: 0;
      font-family: 'Bricolage Grotesque', sans-serif;
      font-size: 1.85rem;
      font-weight: 800;
      line-height: 1;
      letter-spacing: -0.03em;
      color: var(--ink-primary);
    }

    .hero__proof dt {
      font-size: 0.85rem;
      color: var(--ink-tertiary);
    }

    /* ---- Bento grid ---- */
    .bento {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.75rem;
    }

    .tile {
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 1.5rem;
      min-height: 9.5rem;
      margin: 0;
      padding: 1.35rem;
      border-radius: 1.5rem;
      border: 1px solid transparent;
      transition: transform 220ms var(--ease-snap), border-color 220ms ease;
    }

    a.tile:hover { transform: translateY(-3px); }
    a.tile:hover .tile__arrow { transform: translate(2px, -2px); }
    a.tile:focus-visible { outline: 2px solid var(--green-500); outline-offset: 3px; }

    .tile__label {
      display: block;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      opacity: 0.72;
    }

    .tile__title {
      display: block;
      margin-top: 0.35rem;
      font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif;
      font-size: clamp(1.15rem, 1.45vw, 1.4rem);
      font-weight: 700;
      line-height: 1.15;
      letter-spacing: -0.02em;
    }

    .tile__arrow {
      position: absolute;
      top: 1.1rem;
      right: 1.2rem;
      font-size: 1.15rem;
      line-height: 1;
      transition: transform 220ms var(--ease-snap);
    }

    .tile--photo {
      grid-column: span 2;
      min-height: 0;
      padding: 0;
      overflow: hidden;
      border-color: var(--border-subtle);
    }

    .tile--photo img {
      display: block;
      width: 100%;
      height: auto;
      aspect-ratio: 16 / 7.6;
      object-fit: cover;
    }

    .tile__chip {
      position: absolute;
      left: 0.9rem;
      bottom: 0.9rem;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.45rem 0.85rem;
      border-radius: 999px;
      background: #ffffff;
      color: #0a0a0a;
      font-size: 0.8rem;
      font-weight: 600;
    }

    .tile--school {
      background: var(--green-500);
      color: #0a0a0a;
    }

    .tile--build {
      background: var(--ink-primary);
      color: var(--surface-base);
    }

    .tile--teams {
      grid-column: span 2;
      flex-direction: row;
      align-items: center;
      justify-content: flex-start;
      gap: 1rem;
      min-height: 0;
      padding-right: 3.25rem;
      background: var(--surface-raised);
      border-color: var(--border-subtle);
      color: var(--ink-primary);
    }

    .tile--teams:hover { border-color: var(--border-default); }

    .tile--teams .tile__arrow { top: 50%; margin-top: -0.6rem; }

    .tile__mark {
      flex: none;
      width: 2.75rem;
      height: 2.75rem;
      border-radius: 0.8rem;
      background: var(--amber-400);
    }

      .nowrap { white-space: nowrap; }

    :host-context(.dark) .hero__accent { color: #5ee49a; }

    /* ---- Responsive ---- */
    @media (max-width: 1100px) {
      .hero__layout { grid-template-columns: 1fr; }
      .bento { max-width: 44rem; }
    }

    @media (max-width: 640px) {
      .hero { padding-block: 112px 56px; }
      .hero__actions { flex-direction: column; align-items: stretch; }
      .hero__link { margin: 0.25rem 0 0; justify-content: center; }
      .hero__proof { gap: 0 1.5rem; }
      .hero__proof dd { font-size: 1.5rem; }
      .tile { min-height: 9rem; padding: 1.1rem; border-radius: 1.25rem; }
      .tile__title { font-size: 1.05rem; }
      .tile--photo { padding: 0; min-height: 0; }
    }

    @media (prefers-reduced-motion: reduce) {
      .tile, .tile__arrow, .hero__link { transition: none; }
      a.tile:hover { transform: none; }
    }
  `],
})
export class HomeHeroComponent {
  readonly proof = [SITE_STATS.learnersTrained, SITE_STATS.clientSatisfaction, SITE_STATS.projectsDelivered];
}
