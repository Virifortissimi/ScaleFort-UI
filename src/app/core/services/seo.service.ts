import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';

export interface SeoConfig {
  title: string;
  description: string;
  canonical?: string;
  ogImage?: string;
  /** Keep the page out of search indexes (404, auth, dashboards). */
  noindex?: boolean;
}

const SEO_MAP: Record<string, SeoConfig> = {
  '/': {
    title: 'Scalefort | Tech School, IT Services & Corporate Training in Lagos, Nigeria',
    description:
      "Africa's complete tech company. Train your career, build your product, upskill your team. Lagos-based, serving Africa.",
  },
  '/tech-school': {
    title: 'Tech Bootcamp in Lagos | .NET, Frontend & Coding with AI | Scalefort Tech School',
    description:
      'Three focused tracks: .NET Engineering, Frontend Engineering and Coding with AI. 3 months of training plus a 3-month internship, starting 6 February 2027. 100% remote, NGN 300,000 + VAT.',
  },
  '/tech-school/courses': {
    title: 'Courses: .NET, Frontend & Coding with AI | Scalefort Tech School',
    description:
      'Compare the three Scalefort Tech School tracks: .NET Engineering, Frontend Engineering and Coding with AI. 3 months of training and a 3-month internship, fully remote.',
  },
  '/tech-school/apply': {
    title: 'Apply Now | Scalefort Tech School',
    description: 'Apply to Scalefort Tech School and begin your structured Learn, Intern, Get Hired journey.',
  },
  '/courses/dotnet': {
    title: '.NET Engineering Track | Scalefort Tech School',
    description: 'Build production APIs and enterprise systems with C#, ASP.NET Core and SQL. 3 months of training plus a 3-month internship, remote.',
  },
  '/courses/frontend': {
    title: 'Frontend Engineering Track | Scalefort Tech School',
    description: 'Build fast, accessible web apps with HTML, CSS, JavaScript, TypeScript and React. 3 months of training plus a 3-month internship, remote.',
  },
  '/courses/coding-with-ai': {
    title: 'Coding with AI Track | Scalefort Tech School',
    description:
      'Learn to design, build, test and ship software with AI coding assistants and LLM APIs. 3 months of training plus a 3-month internship, remote.',
  },
  '/it-services': {
    title: 'Web Development & IT Solutions in Lagos | Scalefort',
    description:
      'Full-stack web dev, cloud integration, API engineering & DevOps in Lagos. 50+ projects, 98% client satisfaction. Get a free consultation.',
  },
  '/it-services/portfolio': {
    title: 'IT Services Portfolio | Scalefort',
    description: 'Selected Scalefort delivery work across web platforms, APIs, cloud and DevOps.',
  },
  '/it-services/quote': {
    title: 'Request a Project Quote | Scalefort IT Services',
    description: 'Tell us about your project and budget. We reply within one business day.',
  },
  '/corporate-training': {
    title: 'Corporate Tech Training in Nigeria | Scalefort',
    description:
      'Custom tech upskilling for enterprise teams. Cloud, cybersecurity, data literacy & agile. 5-100 participants.',
  },
  '/corporate-training/apply': {
    title: 'Corporate Training Enquiry | Scalefort',
    description: 'Plan a custom training programme for your team with Scalefort.',
  },
  '/about': {
    title: "About Scalefort | Empowering Africa's Tech Ecosystem",
    description:
      "Scalefort is Africa's complete tech partner - training developers, building products, and upskilling enterprises from Lagos, Nigeria.",
  },
  '/blog': {
    title: 'Blog | Scalefort',
    description: 'Career guides, engineering notes and tech-industry insight from the Scalefort team.',
  },
  '/events': {
    title: 'Events & Webinars | Scalefort',
    description: 'Upcoming Scalefort info sessions, webinars and community events.',
  },
  '/alumni': {
    title: 'Alumni | Scalefort Tech School',
    description: 'Meet Scalefort Tech School graduates and hire job-ready developers.',
  },
  '/products': {
    title: 'Products | Scalefort',
    description: 'Software Scalefort builds and runs: Acadence for schools, Hospora for hospitals, Datara for business intelligence, Komuvo for estates, Ofiis for remote teams and FoodBot for nutrition.',
  },
  '/mentorship': {
    title: 'Mentorship | Scalefort',
    description: 'One-to-one guidance from working engineers to accelerate your tech career.',
  },
  '/faq': {
    title: 'FAQs | Scalefort Tech School & IT Services',
    description: 'Find answers about programmes, pricing, delivery format, and Scalefort services.',
  },
  '/contact': {
    title: 'Contact Scalefort | Lagos, Nigeria',
    description: 'Speak with the Scalefort team about Tech School, IT Services, or Corporate Training.',
  },
  '/future-creators-tech-camp': {
    title: 'Future Creators Tech Camp | Scalefort',
    description: 'Scalefort Future Creators Tech Camp: a 3-week virtual technology camp for children ages 7-15.',
    ogImage: '/assets/images/camps/future-creators-tech-camp.jpeg',
  },
};

const NOT_FOUND: SeoConfig = {
  title: 'Page not found | Scalefort',
  description: 'The page you are looking for does not exist.',
  noindex: true,
};

const NOINDEX_PREFIXES = [
  '/login', '/register', '/forgot-password', '/reset-password', '/verify-2fa', '/confirm-',
  '/affiliate', '/admin', '/payment/',
];

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  init(): void {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        const path = event.urlAfterRedirects.split(/[?#]/)[0] || '/';
        if (this.isWildcardRoute()) {
          this.apply(NOT_FOUND, '/');
          return;
        }
        const config = SEO_MAP[path] ?? {
          title: "Scalefort | Africa's Complete Tech Company",
          description: 'Tech School, IT Services & Corporate Training in Lagos, Nigeria.',
        };

        this.apply(config, path);
      });
  }

  private isWildcardRoute(): boolean {
    let route = this.router.routerState.snapshot.root;
    while (route.firstChild) {
      route = route.firstChild;
    }
    return route.routeConfig?.path === '**';
  }

  apply(config: SeoConfig, path: string): void {
    const baseUrl = 'https://www.scalefort.org';
    const canonical = `${baseUrl}${config.canonical ?? path}`;
    const ogImage = `${baseUrl}${config.ogImage ?? '/assets/og-image.png'}`;
    const noindex = config.noindex || NOINDEX_PREFIXES.some((prefix) => path.startsWith(prefix));

    this.title.setTitle(config.title);
    this.meta.updateTag({ name: 'description', content: config.description });
    this.meta.updateTag({ name: 'robots', content: noindex ? 'noindex, nofollow' : 'index, follow' });
    this.meta.updateTag({ property: 'og:title', content: config.title });
    this.meta.updateTag({ property: 'og:description', content: config.description });
    this.meta.updateTag({ property: 'og:url', content: canonical });
    this.meta.updateTag({ property: 'og:image', content: ogImage });
    this.meta.updateTag({ name: 'twitter:title', content: config.title });
    this.meta.updateTag({ name: 'twitter:description', content: config.description });
    this.meta.updateTag({ name: 'twitter:image', content: ogImage });

    let link = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.rel = 'canonical';
      this.document.head.appendChild(link);
    }
    link.href = canonical;
  }
}
