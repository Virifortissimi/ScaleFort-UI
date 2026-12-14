import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SchemaService } from '../../core/services/schema.service';
import {
  CaseStudyCarouselComponent,
  CtaBandComponent,
  LogoMarqueeComponent,
  SectionHeadComponent,
  StatBandComponent,
  TabComponent,
  TabsComponent,
  TimelineComponent,
} from '../../shared/sections';
import { IT_SERVICES_STATS } from '../../shared/data/site-stats.data';
import { IT_SERVICES_PROCESS } from '../../shared/data/process.data';
import { companyLogos } from '../../shared/data/company-logos.data';

interface ServiceItem {
  title: string;
  body: string;
  tags: readonly string[];
  image: string;
  imageAlt: string;
}

interface ServiceGroup {
  label: string;
  services: ReadonlyArray<ServiceItem>;
}

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [
    RouterLink,
    CaseStudyCarouselComponent,
    CtaBandComponent,
    LogoMarqueeComponent,
    SectionHeadComponent,
    StatBandComponent,
    TabComponent,
    TabsComponent,
    TimelineComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section">
      <div class="container-base grid grid-cols-1 gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p class="overline overline-amber mb-4">Scalefort IT Services</p>
          <h1 class="type-display text-ink m-0">Full-cycle IT solutions for modern businesses</h1>
          <p class="type-body-l text-ink-soft mt-6 mb-8 max-w-2xl">
            From concept to deployment, we deliver digital solutions that drive growth, innovation, and transformation for businesses of all sizes.
          </p>
          <div class="flex flex-col sm:flex-row gap-3">
            <a routerLink="/it-services/quote" class="btn-primary btn-lg no-underline">Start your project</a>
            <a routerLink="/it-services/portfolio" class="btn-secondary btn-lg no-underline">See our work</a>
          </div>
          <ul class="mt-8 m-0 p-0 list-none flex flex-wrap gap-2" aria-label="How we work">
            @for (chip of trustChips; track chip) {
              <li class="tag">{{ chip }}</li>
            }
          </ul>
        </div>
        <div class="overflow-hidden rounded-[2rem] border border-line bg-surface-raised p-3">
          <img [src]="heroImage" alt="IT services planning board showing delivery, cloud, and product systems" class="w-full rounded-[1.4rem] object-cover" loading="eager" decoding="async" />
        </div>
      </div>
    </section>

    <app-logo-marquee [logos]="logos" label="Part of the Scalefort ecosystem" />
    <app-stat-band [stats]="stats" eyebrow="Delivery confidence" title="Measured impact from architecture to launch" />

    <section class="section">
      <div class="container-base">
        <app-section-head eyebrow="What we build" title="Services across the product lifecycle" />
        <app-tabs label="Service categories">
          @for (group of serviceGroups; track group.label) {
            <app-tab [label]="group.label">
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                @for (item of group.services; track item.title) {
                  <article class="flex flex-col rounded-[1.25rem] border border-line bg-surface-raised p-5">
                    <img [src]="item.image" [alt]="item.imageAlt" class="w-full h-40 object-cover rounded-xl mb-5" loading="lazy" decoding="async" />
                    <h3 class="type-h3 text-ink m-0">{{ item.title }}</h3>
                    <p class="mt-2 mb-5 text-ink-soft">{{ item.body }}</p>
                    <ul class="mt-auto m-0 p-0 list-none flex flex-wrap gap-2">
                      @for (tag of item.tags; track tag) {
                        <li class="tag">{{ tag }}</li>
                      }
                    </ul>
                  </article>
                }
              </div>
            </app-tab>
          }
        </app-tabs>
      </div>
    </section>

    <section class="section bg-surface-subtle">
      <div class="container-base">
        <app-section-head eyebrow="Our development process" title="A clear delivery path from idea to launch" />
        <app-timeline [steps]="process" />
      </div>
    </section>

    <section class="section">
      <div class="container-base">
        <app-section-head
          eyebrow="Technology stack"
          title="Technologies we work with"
          lead="Chosen for reliability, speed to value, and long-term maintainability."
        />
        <dl class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6 m-0">
          @for (stack of stackGroups; track stack.label) {
            <div class="border-t border-line pt-4">
              <dt class="text-sm font-semibold uppercase tracking-[0.14em] text-ink mb-3">{{ stack.label }}</dt>
              <dd class="m-0 flex flex-wrap gap-2">
                @for (item of stack.items; track item) {
                  <span class="tag">{{ item }}</span>
                }
              </dd>
            </div>
          }
        </dl>
      </div>
    </section>

    <app-case-study-carousel eyebrow="Portfolio snapshot" />

    <app-cta-band
      eyebrow="Have a product to build?"
      title="Let's scope it together."
      body="Share your idea or the system you want to improve. Our engineering team responds with next steps and an estimate."
      [primary]="{ label: 'Get a project estimate', link: '/it-services/quote' }"
      bookCall="Book a 30-min call"
    />
  `,
})
export class ServicesComponent implements OnInit {
  private readonly schema = inject(SchemaService);
  readonly heroImage = 'assets/images/services/hero-it-systems-board.svg';

  readonly logos = companyLogos;
  readonly stats = IT_SERVICES_STATS;
  readonly process = IT_SERVICES_PROCESS;

  readonly trustChips: ReadonlyArray<string> = [
    'Security-first architecture',
    'Cloud and DevOps enabled',
    'Product + engineering partnership',
    'Transparent sprint reporting',
  ];

  readonly serviceGroups: ReadonlyArray<ServiceGroup> = [
    {
      label: 'Build',
      services: [
        {
          title: 'Custom Web Development',
          body: 'Tailored web applications built with modern frameworks and scalable architectures. Responsive, fast, and SEO-friendly.',
          tags: ['Angular', 'Node.js', '.NET', 'TypeScript'],
          image: 'assets/images/services/service-web-development.svg',
          imageAlt: 'Custom web development illustration with interface panels and code views',
        },
        {
          title: 'E-Commerce Solutions',
          body: 'Complete online store development with secure payment integration, inventory management, and shopping cart systems.',
          tags: ['WooCommerce', 'Shopify', 'Paystack', 'Flutterwave'],
          image: 'assets/images/services/service-ecommerce.svg',
          imageAlt: 'E-commerce illustration with storefront, payments, and cart workflow',
        },
        {
          title: 'UI/UX Design',
          body: 'User-centred interface design and prototyping. From wireframes to interactive prototypes validated through user testing.',
          tags: ['Figma', 'User Testing', 'Design Systems', 'Prototyping'],
          image: 'assets/images/services/service-uiux.svg',
          imageAlt: 'UI and UX design illustration with wireframes, layouts, and design system cards',
        },
      ],
    },
    {
      label: 'Integrate & scale',
      services: [
        {
          title: 'Cloud Integration & DevOps',
          body: 'Cloud infrastructure setup, migration services, and automated deployment pipelines. AWS, Azure, and GCP experts.',
          tags: ['AWS', 'Azure', 'Docker', 'Kubernetes', 'Terraform'],
          image: 'assets/images/services/service-cloud-devops.svg',
          imageAlt: 'Cloud integration and DevOps illustration with connected services and pipelines',
        },
        {
          title: 'API Development',
          body: 'Custom REST and GraphQL API development with third-party integrations and microservices architecture.',
          tags: ['REST', 'GraphQL', 'Node.js', '.NET', 'Python'],
          image: 'assets/images/services/service-api-development.svg',
          imageAlt: 'API development illustration with service nodes and integration mapping',
        },
      ],
    },
    {
      label: 'Run & support',
      services: [
        {
          title: 'Maintenance & Support',
          body: 'Ongoing performance optimisation, security updates, and 24/7 monitoring to keep your systems running at peak performance.',
          tags: ['24/7 Monitoring', 'Security Updates', 'Performance Optimisation'],
          image: 'assets/images/services/service-support.svg',
          imageAlt: 'Maintenance and support illustration with uptime monitoring and response tracking',
        },
      ],
    },
  ];

  readonly stackGroups: ReadonlyArray<{ label: string; items: readonly string[] }> = [
    { label: 'Frontend', items: ['Angular', 'TypeScript', 'HTML5', 'CSS3', 'Tailwind CSS'] },
    { label: 'Backend', items: ['Node.js', 'Python', '.NET', 'Django', 'FastAPI'] },
    { label: 'Cloud', items: ['AWS', 'Azure', 'Google Cloud'] },
    { label: 'DevOps', items: ['Docker', 'Kubernetes', 'Terraform', 'GitHub Actions'] },
    { label: 'Database', items: ['PostgreSQL', 'MongoDB', 'MySQL', 'Redis'] },
    { label: 'Design', items: ['Figma', 'Adobe XD'] },
  ];

  ngOnInit(): void {
    this.schema.inject(
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: 'Scalefort IT Services',
        areaServed: 'Nigeria',
        provider: { '@type': 'Organization', name: 'Scalefort' },
      },
      'schema-it-services'
    );
  }
}
