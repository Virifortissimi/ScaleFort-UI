import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SectionHeadComponent } from '../../../shared/sections';
import { ProductCardComponent } from '../../../shared/components/product-card.component';
import { PRODUCTS } from '../../../shared/data/products.data';

@Component({
  selector: 'app-home-products',
  standalone: true,
  imports: [SectionHeadComponent, ProductCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section">
      <div class="container-base">
        <app-section-head
          eyebrow="Our products"
          title="Software we build and run"
          lead="Six live products for schools, hospitals, businesses and communities, built by the same team that builds for our clients."
          actionLabel="See all products"
          actionLink="/products"
        />
        <div class="hp-grid">
          @for (product of products; track product.slug) {
            <app-product-card [product]="product" [compact]="true" placement="home" />
          }
        </div>
      </div>
    </section>
  `,
  styles: [`
    :host { display: block; }
    .hp-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; }
    @media (max-width: 1024px) { .hp-grid { grid-template-columns: 1fr 1fr; } }
    @media (max-width: 640px) { .hp-grid { grid-template-columns: 1fr; } }
  `],
})
export class HomeProductsComponent {
  readonly products = PRODUCTS;
}
