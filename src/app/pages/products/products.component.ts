import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SchemaService } from '../../core/services/schema.service';
import { ProductCardComponent } from '../../shared/components/product-card.component';
import { CtaBandComponent, PageHeroComponent, type PageHeroTile } from '../../shared/sections';
import { PRODUCTS, PRODUCT_AUDIENCES, ProductAudience } from '../../shared/data/products.data';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [RouterLink, ProductCardComponent, CtaBandComponent, PageHeroComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-hero
      eyebrow="Scalefort Products"
      title="Software we build"
      accentText="and run."
      lead="Besides building for clients, we build and run our own software for schools, hospitals, businesses and communities across Africa."
      [primary]="{ label: 'See the products', link: '/products', fragment: 'all' }"
      [secondary]="{ label: 'Build yours with us', link: '/it-services/quote' }"
      [facts]="facts"
      [tiles]="tiles"
    />

    <section class="section bg-surface-subtle scroll-mt-24" id="all">
      <div class="container-base">
        <div class="pr-head">
          <div>
            <h2 class="type-h2 text-ink m-0">Our products</h2>
            <p class="mt-2 mb-0 text-ink-soft">{{ visible().length }} {{ visible().length === 1 ? 'product' : 'products' }}{{ audience() ? ' for ' + audienceLabel() : '' }}, all live today.</p>
          </div>
          <div class="pr-chips" role="group" aria-label="Filter products by audience">
            <button type="button" [class.is-active]="audience() === ''" [attr.aria-pressed]="audience() === ''" (click)="audience.set('')">All</button>
            @for (a of audiences; track a.key) {
              <button type="button" [class.is-active]="audience() === a.key" [attr.aria-pressed]="audience() === a.key" (click)="audience.set(a.key)">{{ a.label }}</button>
            }
          </div>
        </div>

        <div class="pr-grid">
          @for (product of visible(); track product.slug) {
            <app-product-card [product]="product" placement="products-page" />
          }
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container-base">
        <div class="pr-same">
          <div class="pr-same__intro">
            <p class="pr-same__eyebrow">Built by the same team</p>
            <h2 class="pr-same__title">The people behind these products can build yours, or teach you how.</h2>
          </div>
          <a routerLink="/it-services" class="pr-same__tile pr-same__tile--ink no-underline">
            <span class="pr-same__label">IT Services</span>
            <span class="pr-same__text">Want a product like this? We'll design, build and run it with you.</span>
            <span aria-hidden="true" class="pr-same__arrow">↗</span>
          </a>
          <a routerLink="/tech-school" class="pr-same__tile pr-same__tile--green no-underline">
            <span class="pr-same__label">Tech School</span>
            <span class="pr-same__text">Learn to build software like this. Next cohort starts 6 February 2027.</span>
            <span aria-hidden="true" class="pr-same__arrow">↗</span>
          </a>
        </div>
      </div>
    </section>

    <app-cta-band
      eyebrow="Have an idea for a product?"
      title="Let's build it together."
      body="Tell us what you want to build. Our engineering team responds with next steps and an estimate."
      [primary]="{ label: 'Get a project estimate', link: '/it-services/quote' }"
      bookCall="Book a 30-min call"
    />
  `,
  styles: [`
    :host { display: block; }
    .pr-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1.25rem; margin-bottom: 2rem; }
    .pr-chips { display: flex; flex-wrap: wrap; gap: 0.5rem; }
    .pr-chips button {
      padding: 0.5rem 1rem; border-radius: 999px; border: 1px solid var(--border-subtle); background: var(--surface-base);
      font-size: 0.9rem; font-weight: 600; color: var(--ink-primary); transition: border-color 150ms ease;
    }
    .pr-chips button:hover { border-color: var(--border-default); }
    .pr-chips button.is-active { background: var(--ink-primary); border-color: var(--ink-primary); color: var(--surface-base); }
    .pr-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.25rem; }

    .pr-same { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr) minmax(0, 1fr); gap: 1rem; align-items: stretch; }
    .pr-same__intro { padding-right: 1rem; align-self: center; }
    .pr-same__eyebrow { margin: 0; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--green-600); }
    :host-context(.dark) .pr-same__eyebrow { color: #5ee49a; }
    .pr-same__title { margin: 0.6rem 0 0; font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-size: clamp(1.4rem, 2.4vw, 1.9rem); font-weight: 800; line-height: 1.12; letter-spacing: -0.03em; color: var(--ink-primary); }
    .pr-same__tile { position: relative; display: flex; flex-direction: column; gap: 0.75rem; justify-content: flex-end; min-height: 11rem; padding: 1.5rem; border-radius: 1.5rem; transition: transform 200ms ease; }
    .pr-same__tile:hover { transform: translateY(-3px); }
    .pr-same__tile:focus-visible { outline: 2px solid var(--green-500); outline-offset: 3px; }
    .pr-same__tile--ink { background: var(--ink-primary); color: var(--surface-base); }
    .pr-same__tile--green { background: var(--green-500); color: #ffffff; }
    .pr-same__label { font-size: 0.75rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; opacity: 0.75; }
    .pr-same__text { font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-size: 1.2rem; font-weight: 700; line-height: 1.2; letter-spacing: -0.015em; }
    .pr-same__arrow { position: absolute; top: 1.2rem; right: 1.3rem; font-size: 1.2rem; }

    @media (max-width: 1024px) {
      .pr-grid { grid-template-columns: 1fr 1fr; }
      .pr-same { grid-template-columns: 1fr 1fr; }
      .pr-same__intro { grid-column: 1 / -1; }
    }
    @media (max-width: 640px) {
      .pr-grid, .pr-same { grid-template-columns: 1fr; }
    }
    @media (prefers-reduced-motion: reduce) { .pr-same__tile:hover { transform: none; } }
  `],
})
export class ProductsComponent implements OnInit {
  private readonly schema = inject(SchemaService);

  readonly products = PRODUCTS;
  readonly audiences = PRODUCT_AUDIENCES;
  readonly audience = signal<ProductAudience | ''>('');
  readonly visible = computed(() => (this.audience() ? this.products.filter((p) => p.audience === this.audience()) : this.products));
  readonly audienceLabel = computed(() => this.audiences.find((a) => a.key === this.audience())?.label.toLowerCase() ?? '');

  readonly facts: readonly string[] = ['6 live products', 'Built and run by Scalefort', 'Made for African markets'];

  readonly tiles: readonly PageHeroTile[] = [
    { label: 'Education & healthcare', title: 'Acadence · Hospora', body: 'Run schools and hospitals.', tone: 'ink', wide: true, fragment: 'all' },
    { label: 'Business', title: 'Datara · Ofiis', tone: 'green', fragment: 'all' },
    { label: 'Communities & people', title: 'Komuvo · FoodBot', tone: 'amber', fragment: 'all' },
  ];

  ngOnInit(): void {
    this.schema.inject(
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Scalefort products',
        itemListElement: this.products.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'SoftwareApplication',
            name: p.name,
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Web',
            description: `${p.tagline} ${p.points.join('. ')}.`,
            url: p.url,
            publisher: { '@type': 'Organization', name: 'Scalefort', url: 'https://www.scalefort.org' },
          },
        })),
      },
      'schema-products'
    );
  }
}
