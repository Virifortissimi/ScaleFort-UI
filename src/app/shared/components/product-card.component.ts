import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ScalefortProduct, productLink } from '../data/products.data';

/**
 * Flat card for one Scalefort product. The logo sits on a white tile in both themes so every
 * product's own full-colour logo stays readable; the brand colour appears only as a thin bar.
 */
@Component({
  selector: 'app-product-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (product(); as p) {
      <article class="pc" [class.pc--compact]="compact()">
        <a class="pc__logo" [href]="href()" target="_blank" rel="noopener" [attr.aria-label]="'Visit ' + p.name + ' (opens in a new tab)'">
          <span class="pc__bar" [style.background]="p.accent" aria-hidden="true"></span>
          <img [src]="p.logo" [alt]="p.name + ' logo'" loading="lazy" decoding="async" />
        </a>
        <div class="pc__body">
          <h3 class="pc__name">{{ p.name }}</h3>
          <p class="pc__cat">{{ p.category }} · <span>{{ p.forWho }}</span></p>
          <p class="pc__tagline">{{ p.tagline }}</p>
          @if (!compact()) {
            <ul class="pc__points">
              @for (point of p.points; track point) { <li>{{ point }}</li> }
            </ul>
          }
          <a class="pc__link no-underline" [href]="href()" target="_blank" rel="noopener">
            Visit {{ p.host }} <span aria-hidden="true">↗</span>
          </a>
        </div>
      </article>
    }
  `,
  styles: [`
    :host { display: block; height: 100%; }
    .pc { display: flex; flex-direction: column; height: 100%; border: 1px solid var(--border-subtle); border-radius: 1.5rem; background: var(--surface-base); overflow: hidden; }
    .pc__logo {
      position: relative; display: grid; place-items: center; height: 9rem; padding: 1.75rem 2rem;
      background: #ffffff; border-bottom: 1px solid var(--border-subtle);
    }
    .pc--compact .pc__logo { height: 7rem; padding: 1.25rem 1.5rem; }
    .pc__bar { position: absolute; top: 0; left: 0; right: 0; height: 4px; }
    .pc__logo img { max-width: 100%; max-height: 3.2rem; width: auto; height: auto; object-fit: contain; transition: transform 200ms ease; }
    .pc--compact .pc__logo img { max-height: 2.6rem; }
    .pc__logo:hover img { transform: scale(1.03); }
    .pc__logo:focus-visible, .pc__link:focus-visible { outline: 2px solid var(--green-500); outline-offset: 2px; }
    .pc__body { display: flex; flex-direction: column; flex: 1; padding: 1.35rem 1.5rem 1.5rem; }
    .pc--compact .pc__body { padding: 1.1rem 1.25rem 1.25rem; }
    .pc__name { margin: 0 0 0.3rem; font-size: 0.95rem; font-weight: 800; color: var(--ink-primary); }
    .pc__cat { margin: 0; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--ink-tertiary); }
    .pc__cat span { font-weight: 600; text-transform: none; letter-spacing: 0; }
    .pc__tagline {
      margin: 0.5rem 0 0; font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-size: 1.3rem; font-weight: 700;
      line-height: 1.2; letter-spacing: -0.02em; color: var(--ink-primary);
    }
    .pc--compact .pc__tagline { font-size: 1.05rem; }
    .pc__points { margin: 1rem 0 0; padding: 0; list-style: none; display: grid; gap: 0.45rem; }
    .pc__points li { position: relative; padding-left: 1.4rem; font-size: 0.92rem; color: var(--ink-secondary); }
    .pc__points li::before { content: '✓'; position: absolute; left: 0; font-weight: 800; color: var(--green-600); }
    :host-context(.dark) .pc__points li::before { color: #5ee49a; }
    .pc__link { margin-top: auto; padding-top: 1.25rem; font-size: 0.92rem; font-weight: 700; color: var(--ink-primary); }
    .pc__link:hover { text-decoration: underline; }
    @media (prefers-reduced-motion: reduce) { .pc__logo:hover img { transform: none; } }
  `],
})
export class ProductCardComponent {
  readonly product = input.required<ScalefortProduct>();
  readonly compact = input(false);
  /** Where the card is shown, recorded as the UTM campaign. */
  readonly placement = input('products');
  readonly href = computed(() => productLink(this.product(), this.placement()));
}
