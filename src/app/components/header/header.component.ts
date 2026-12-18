import { ChangeDetectionStrategy, ChangeDetectorRef, Component, DestroyRef, ElementRef, HostListener, NgZone, ViewChild, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { NavigationStart, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs/operators';
import { ThemeService } from '../../core/services/theme.service';
import { AuthService } from '../../core/services/auth.service';
import { PRODUCTS, productLink } from '../../shared/data/products.data';

type NavIcon =
  | 'school'
  | 'build'
  | 'team'
  | 'blog'
  | 'events'
  | 'alumni'
  | 'about'
  | 'faq'
  | 'contact'
  | 'camp'
  | 'mentor'
  | 'product';

interface NavLink {
  label: string;
  href: string;
  description: string;
  icon: NavIcon;
  /** Opens another site in a new tab (our products). */
  external?: boolean;
}

interface NavFeature {
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
  href: string;
  tone: 'green' | 'ink' | 'amber';
}

interface NavDropdown {
  key: string;
  label: string;
  links: ReadonlyArray<NavLink>;
  feature: NavFeature;
}

interface ThemeOption {
  value: 'light' | 'system' | 'dark';
  label: string;
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NgClass],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [`
    .nav-pop {
      position: absolute;
      top: calc(100% + 14px);
      left: -0.5rem;
      z-index: 1090;
      display: grid;
      grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
      gap: 0.5rem;
      width: 640px;
      padding: 0.5rem;
      border: 1px solid var(--border-subtle);
      border-radius: 1.25rem;
      background: var(--surface-base);
      box-shadow: 0 18px 44px rgba(10, 10, 10, 0.1);
      animation: navPopIn 160ms ease-out;
    }
    .nav-pop__links { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.125rem; }
    .nav-pop__item {
      display: grid;
      grid-template-columns: 2.5rem 1fr;
      align-items: center;
      gap: 0.85rem;
      padding: 0.7rem 0.75rem;
      border-radius: 0.9rem;
      color: var(--ink-primary);
      transition: background-color 150ms ease;
    }
    .nav-pop__item:hover, .nav-pop__item:focus-visible { background: var(--surface-subtle); }
    .nav-pop__item:focus-visible { outline: 2px solid var(--green-500); outline-offset: -2px; }
    .nav-pop__icon {
      display: grid;
      place-items: center;
      width: 2.5rem;
      height: 2.5rem;
      border-radius: 0.75rem;
      border: 1px solid var(--border-subtle);
      background: var(--surface-base);
      color: var(--ink-primary);
      transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
    }
    .nav-pop__icon svg { width: 1.15rem; height: 1.15rem; }
    .nav-pop__item:hover .nav-pop__icon, .nav-pop__item.is-active .nav-pop__icon {
      background: var(--green-500);
      border-color: var(--green-500);
      color: #ffffff;
    }
    .nav-pop__label { display: block; font-size: 0.92rem; font-weight: 600; line-height: 1.3; }
    .nav-pop__ext { font-size: 0.75rem; color: var(--ink-tertiary); }
    .nav-pop__desc { display: block; margin-top: 0.1rem; font-size: 0.8rem; line-height: 1.4; color: var(--ink-tertiary); }
    .nav-pop__feature {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      padding: 1.25rem;
      border-radius: 0.9rem;
      transition: transform 180ms ease;
    }
    .nav-pop__feature:hover { transform: translateY(-2px); }
    .nav-pop__feature:focus-visible { outline: 2px solid var(--green-500); outline-offset: 2px; }
    .nav-pop__feature--green { background: var(--green-500); color: #ffffff; }
    .nav-pop__feature--ink { background: var(--ink-primary); color: var(--surface-base); }
    .nav-pop__feature--amber { background: var(--amber-400); color: #0a0a0a; }
    .nav-pop__eyebrow { font-size: 0.7rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; opacity: 0.72; }
    .nav-pop__ftitle { font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-size: 1.3rem; font-weight: 800; line-height: 1.1; letter-spacing: -0.02em; }
    .nav-pop__fbody { font-size: 0.85rem; line-height: 1.45; opacity: 0.85; }
    .nav-pop__cta { margin-top: auto; padding-top: 0.75rem; font-size: 0.85rem; font-weight: 700; }
    @keyframes navPopIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
    @media (prefers-reduced-motion: reduce) { .nav-pop { animation: none; } .nav-pop__feature:hover { transform: none; } }
  `],
  template: `
    <header
      class="site-header navbar navbar-shell"
      [ngClass]="scrolled || !!openDropdown ? 'navbar-scrolled' : 'navbar-transparent'"
    >
      <div class="container-base flex items-center justify-between h-full w-full gap-4 lg:gap-7">
        <div class="flex items-center gap-5 lg:gap-8 min-w-0">
          <a routerLink="/" aria-label="Scalefort home" class="shrink-0" (click)="closeMenus()">
            <img [src]="theme.theme() === 'dark' ? logoDarkUrl : logoLightUrl" alt="Scalefort" class="h-9 w-auto" />
          </a>

          <nav class="hidden lg:flex items-center gap-1 lg:gap-2" aria-label="Primary">
            @for (group of navDropdowns; track group.key) {
              <div class="relative">
              <button
                type="button"
                class="nav-dropdown-trigger inline-flex items-center gap-2 text-sm font-medium text-text-body px-4 py-2.5 rounded-lg transition-colors duration-150 hover:bg-[var(--surface-subtle)]"
                [ngClass]="(openDropdown === group.key || isGroupActive(group)) ? 'font-semibold nav-link-active' : ''"
                [attr.aria-expanded]="openDropdown === group.key"
                [attr.aria-controls]="'mega-menu-' + group.key"
                (click)="toggleDropdown(group.key)"
              >
                {{ group.label }}
                <svg
                  class="h-4 w-4 transition-transform duration-200"
                  [ngClass]="openDropdown === group.key ? 'rotate-180' : ''"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  aria-hidden="true"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 7.5L10 12.5L15 7.5" />
                </svg>
              </button>

              @if (openDropdown === group.key) {
                <div class="mega-menu-panel nav-pop" [id]="'mega-menu-' + group.key" role="region" [attr.aria-label]="group.label + ' menu'">
                  <ul class="nav-pop__links">
                    @for (link of group.links; track link.href) {
                      <li>
                        @if (link.external) {
                          <a [href]="link.href" target="_blank" rel="noopener" (click)="closeDropdown()" class="nav-pop__item no-underline">
                            <span class="nav-pop__icon" aria-hidden="true">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                                @for (path of iconPaths(link.icon); track path) {
                                  <path stroke-linecap="round" stroke-linejoin="round" [attr.d]="path" />
                                }
                              </svg>
                            </span>
                            <span>
                              <span class="nav-pop__label">{{ link.label }} <span class="nav-pop__ext" aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></span>
                              <span class="nav-pop__desc">{{ link.description }}</span>
                            </span>
                          </a>
                        } @else {
                          <a [routerLink]="link.href" routerLinkActive="is-active" (click)="closeDropdown()" class="nav-pop__item no-underline">
                            <span class="nav-pop__icon" aria-hidden="true">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                                @for (path of iconPaths(link.icon); track path) {
                                  <path stroke-linecap="round" stroke-linejoin="round" [attr.d]="path" />
                                }
                              </svg>
                            </span>
                            <span>
                              <span class="nav-pop__label">{{ link.label }}</span>
                              <span class="nav-pop__desc">{{ link.description }}</span>
                            </span>
                          </a>
                        }
                      </li>
                    }
                  </ul>
                  <a [routerLink]="group.feature.href" (click)="closeDropdown()" class="nav-pop__feature no-underline" [ngClass]="'nav-pop__feature--' + group.feature.tone">
                    <span class="nav-pop__eyebrow">{{ group.feature.eyebrow }}</span>
                    <span class="nav-pop__ftitle">{{ group.feature.title }}</span>
                    <span class="nav-pop__fbody">{{ group.feature.body }}</span>
                    <span class="nav-pop__cta">{{ group.feature.cta }} <span aria-hidden="true">→</span></span>
                  </a>
                </div>
              }
              </div>
            }
          </nav>
        </div>

        <div class="hidden lg:flex items-center gap-2 lg:gap-3 ml-auto">
          <div class="hidden xl:flex items-center gap-1 border border-border-base rounded-pill p-1">
            @for (option of themeOptions; track option.value) {
              <button
                type="button"
                [attr.aria-label]="option.label"
                [attr.title]="option.label"
                [attr.aria-pressed]="theme.preference() === option.value"
                (click)="theme.setTheme(option.value)"
                class="inline-flex items-center justify-center h-8 w-8 rounded-full border transition-colors"
                [ngClass]="theme.preference() === option.value ? 'bg-bg-subtle border-border-base text-text-primary' : 'bg-transparent border-transparent text-text-muted hover:bg-bg-subtle hover:text-text-primary'"
              >
                @if (option.value === 'light') {
                  <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                    <circle cx="12" cy="12" r="4"></circle>
                    <path stroke-linecap="round" d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77"></path>
                  </svg>
                } @else if (option.value === 'system') {
                  <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                    <rect x="3" y="4" width="18" height="12" rx="2"></rect>
                    <path stroke-linecap="round" d="M8 20h8M10 16v4M14 16v4"></path>
                  </svg>
                } @else {
                  <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"></path>
                  </svg>
                }
              </button>
            }
          </div>

          @if (!auth.isAuthenticated()) {
            <a routerLink="/login" class="hidden lg:inline-flex btn-secondary text-sm px-5 py-2.5 no-underline" (click)="closeMenus()">
              Login
            </a>
            <a routerLink="/register" class="hidden lg:inline-flex btn-primary text-sm px-5 py-2.5 no-underline" (click)="closeMenus()">Register</a>
          } @else {
            <a routerLink="/affiliate" class="hidden lg:inline-flex btn-secondary text-sm px-5 py-2.5 no-underline" (click)="closeMenus()">
              Dashboard
            </a>
            <button type="button" (click)="logout()" class="hidden lg:inline-flex btn-primary text-sm px-5 py-2.5">
              Logout
            </button>
          }

          @if (!auth.isAuthenticated()) {
            <a routerLink="/tech-school/apply" class="hidden xl:inline-flex btn-secondary text-sm px-5 py-2.5 no-underline" (click)="closeMenus()">Get Started</a>
          }
        </div>

        <button
          type="button"
          (click)="toggleMobileMenu()"
          [attr.aria-expanded]="mobileOpen"
          aria-label="Toggle navigation menu"
          class="lg:hidden ml-auto p-2 rounded-lg hover:bg-bg-subtle"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" aria-hidden="true">
            @if (mobileOpen) {
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            } @else {
              <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            }
          </svg>
        </button>
      </div>

      @if (mobileOpen) {
        <div #mobileMenuDialog class="fixed top-[68px] left-0 right-0 bg-bg-white border-b border-border-base px-4 py-5 flex flex-col gap-3 lg:hidden z-[999]" role="dialog" aria-modal="true" aria-label="Navigation menu">
          @for (group of navDropdowns; track group.key) {
            <section class="rounded-card border border-border-base bg-bg-subtle p-4">
              <button
                type="button"
                class="w-full flex items-center justify-between gap-3 text-left"
                [attr.aria-expanded]="mobileOpenGroup === group.key"
                [attr.aria-controls]="'mobile-group-' + group.key"
                (click)="toggleMobileGroup(group.key)"
              >
                <span class="text-sm font-semibold uppercase tracking-[0.12em] text-text-primary">{{ group.label }}</span>
                <svg
                  class="h-4 w-4 text-text-primary transition-transform duration-200"
                  [ngClass]="mobileOpenGroup === group.key ? 'rotate-180' : ''"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  aria-hidden="true"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 7.5L10 12.5L15 7.5" />
                </svg>
              </button>

              @if (mobileOpenGroup === group.key) {
                <div class="grid grid-cols-1 gap-1 mt-3" [id]="'mobile-group-' + group.key">
                  @for (link of group.links; track link.href) {
                    @if (link.external) {
                      <a
                        [href]="link.href"
                        target="_blank"
                        rel="noopener"
                        (click)="closeMobileMenu()"
                        class="px-3 py-2.5 text-[0.95rem] font-medium text-text-primary rounded-xl hover:bg-bg-white no-underline transition-colors"
                      >
                        {{ link.label }} <span aria-hidden="true">↗</span>
                      </a>
                    } @else {
                      <a
                        [routerLink]="link.href"
                        (click)="closeMobileMenu()"
                        class="px-3 py-2.5 text-[0.95rem] font-medium text-text-primary rounded-xl hover:bg-bg-white no-underline transition-colors"
                      >
                        {{ link.label }}
                      </a>
                    }
                  }
                </div>
              }
            </section>
          }

          <section class="rounded-card border border-border-base bg-bg-subtle p-4">
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="text-sm font-semibold uppercase tracking-[0.12em] text-text-primary">Appearance</p>
                <p class="mt-1 text-sm leading-6 text-text-body">Choose how Scalefort looks on this device.</p>
              </div>
              <span class="rounded-full border border-border-base bg-bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-text-primary">
                {{ theme.preference() === 'system' ? 'Auto' : theme.preference() }}
              </span>
            </div>

            <div class="mt-4 grid grid-cols-3 gap-2.5">
              @for (option of themeOptions; track option.value) {
                <button
                  type="button"
                  [attr.aria-label]="option.label"
                  [attr.title]="option.label"
                  [attr.aria-pressed]="theme.preference() === option.value"
                  (click)="theme.setTheme(option.value)"
                  class="flex min-h-24 flex-col items-center justify-center gap-2.5 rounded-2xl border px-3 py-3 text-center text-sm font-semibold transition-colors"
                  [ngClass]="theme.preference() === option.value ? 'border-border-strong bg-bg-white text-text-primary ring-1 ring-border-default' : 'border-border-base bg-bg-white/40 text-text-primary hover:bg-bg-white'"
                >
                  @if (option.value === 'light') {
                    <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
                      <circle cx="12" cy="12" r="4"></circle>
                      <path stroke-linecap="round" d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77"></path>
                    </svg>
                  } @else if (option.value === 'system') {
                    <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
                      <rect x="3" y="4" width="18" height="12" rx="2"></rect>
                      <path stroke-linecap="round" d="M8 20h8M10 16v4M14 16v4"></path>
                    </svg>
                  } @else {
                    <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"></path>
                    </svg>
                  }

                  <span>{{ option.value === 'light' ? 'Light' : option.value === 'system' ? 'Auto' : 'Dark' }}</span>
                </button>
              }
            </div>
          </section>

          @if (!auth.isAuthenticated()) {
            <div class="grid grid-cols-1 gap-3 mt-1">
              <a routerLink="/login" (click)="closeMobileMenu()" class="btn-secondary no-underline">Login</a>
              <a routerLink="/register" (click)="closeMobileMenu()" class="btn-primary no-underline">Register</a>
            </div>
          } @else {
            <div class="grid grid-cols-1 gap-3 mt-1">
              <a routerLink="/affiliate" (click)="closeMobileMenu()" class="btn-secondary no-underline">Dashboard</a>
              <button type="button" (click)="logout()" class="btn-primary">Logout</button>
            </div>
          }

          @if (!auth.isAuthenticated()) {
            <a routerLink="/tech-school/apply" (click)="closeMobileMenu()" class="btn-primary mt-1 no-underline">Get Started</a>
          }
        </div>
      }
    </header>
  `,
})
export class HeaderComponent {
  @ViewChild('mobileMenuDialog') private mobileMenuDialog?: ElementRef<HTMLElement>;

  readonly logoLightUrl = 'https://res.cloudinary.com/virifortissimi/image/upload/v1736430718/Goals/unkxyhoxbt2mgqikwe8y.png';
  readonly logoDarkUrl = 'https://res.cloudinary.com/virifortissimi/image/upload/v1737720710/Goals/SCALE-small.png';

  readonly auth = inject(AuthService);
  readonly theme = inject(ThemeService);
  private readonly router = inject(Router);
  private readonly zone = inject(NgZone);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);

  scrolled = false;
  mobileOpen = false;
  mobileOpenGroup: string | null = null;
  openDropdown: string | null = null;
  private previousFocusedElement: HTMLElement | null = null;

  readonly navDropdowns: ReadonlyArray<NavDropdown> = [
    {
      key: 'services',
      label: 'Services',
      feature: {
        eyebrow: '2027 cohorts',
        title: 'Tech School applications are open',
        body: 'Next cohort starts 6 February 2027. .NET, Frontend or Coding with AI, fully remote.',
        cta: 'Apply now',
        href: '/tech-school/apply',
        tone: 'green',
      },
      links: [
        {
          label: 'Tech School',
          href: '/tech-school',
          description: '6 months: 3 months of training, then a 3-month internship.',
          icon: 'school',
        },
        {
          label: 'IT Services',
          href: '/it-services',
          description: 'We design, build and run your web, mobile and cloud products.',
          icon: 'build',
        },
        {
          label: 'Corporate Training',
          href: '/corporate-training',
          description: 'Custom programmes for teams of 5 to 100+.',
          icon: 'team',
        },
        {
          label: 'Kids Tech Camp',
          href: '/future-creators-tech-camp',
          description: 'Holiday coding and creativity camp for ages 7 to 15.',
          icon: 'camp',
        },
      ],
    },
    {
      key: 'products',
      label: 'Products',
      feature: {
        eyebrow: 'Built and run by Scalefort',
        title: 'Software for Africa',
        body: 'Six live products for schools, hospitals, businesses and communities.',
        cta: 'See all products',
        href: '/products',
        tone: 'ink',
      },
      links: PRODUCTS.map((p) => ({
        label: p.name,
        href: productLink(p, 'nav'),
        description: p.category + ' for ' + p.forWho.toLowerCase(),
        icon: 'product' as NavIcon,
        external: true,
      })),
    },
    {
      key: 'community',
      label: 'Community',
      feature: {
        eyebrow: 'Graduate stories',
        title: 'Where our alumni work now',
        body: 'Real roles at real companies, from learners who started where you are.',
        cta: 'Meet the alumni',
        href: '/alumni',
        tone: 'ink',
      },
      links: [
        {
          label: 'Blog',
          href: '/blog',
          description: 'Career guides and engineering insights.',
          icon: 'blog',
        },
        {
          label: 'Events',
          href: '/events',
          description: 'Webinars, workshops and community sessions.',
          icon: 'events',
        },
        {
          label: 'Alumni',
          href: '/alumni',
          description: 'Career journeys and graduate outcomes.',
          icon: 'alumni',
        },
        {
          label: 'Mentorship',
          href: '/mentorship',
          description: 'One-to-one guidance from working engineers.',
          icon: 'mentor',
        },
      ],
    },
    {
      key: 'company',
      label: 'Company',
      feature: {
        eyebrow: 'Talk to us',
        title: 'Have a project or a team to train?',
        body: 'Tell us what you need and our team will get back to you with next steps.',
        cta: 'Contact us',
        href: '/contact',
        tone: 'amber',
      },
      links: [
        {
          label: 'About',
          href: '/about',
          description: 'Our mission, team and story.',
          icon: 'about',
        },
        {
          label: 'FAQ',
          href: '/faq',
          description: 'Admissions, pricing, timelines and support.',
          icon: 'faq',
        },
        {
          label: 'Contact',
          href: '/contact',
          description: 'Programmes, partnerships and projects.',
          icon: 'contact',
        },
      ],
    },
  ];

  readonly themeOptions: ReadonlyArray<ThemeOption> = [
    { value: 'light', label: 'Light mode' },
    { value: 'system', label: 'System mode' },
    { value: 'dark', label: 'Dark mode' },
  ];

  constructor() {
    this.zone.runOutsideAngular(() => {
      const onScroll = () => this.onScroll();
      const onResize = () => this.onResize();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize, { passive: true });
      this.destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
      });
    });

    // Browser back/forward and in-app links must not leave the mobile menu open (and the page scroll-locked).
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationStart),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        if (this.mobileOpen || this.openDropdown) {
          this.closeMobileMenu(false);
          this.openDropdown = null;
          this.cdr.markForCheck();
        }
      });
  }

  private onScroll(): void {
    const scrolled = window.scrollY > 12;
    const closeDropdown = scrolled && this.openDropdown !== null;
    if (scrolled === this.scrolled && !closeDropdown) {
      return;
    }
    this.zone.run(() => {
      this.scrolled = scrolled;
      if (closeDropdown) {
        this.openDropdown = null;
      }
      this.cdr.markForCheck();
    });
  }

  private onResize(): void {
    if (window.innerWidth < 1024) {
      if (this.openDropdown !== null) {
        this.zone.run(() => {
          this.openDropdown = null;
          this.cdr.markForCheck();
        });
      }
      return;
    }
    if (this.mobileOpen) {
      this.zone.run(() => {
        this.closeMobileMenu(false);
        this.cdr.markForCheck();
      });
    }
  }

  @HostListener('document:keydown', ['$event'])
  onDocumentKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      if (this.mobileOpen || this.openDropdown) {
        this.closeMenus();
      }
      return;
    }

    if (!this.mobileOpen || event.key !== 'Tab') {
      return;
    }

    this.trapMobileMenuFocus(event);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.openDropdown) {
      return;
    }

    const target = event.target as HTMLElement | null;
    if (!target) {
      return;
    }

    const clickedTrigger = !!target.closest('.nav-dropdown-trigger');
    const clickedPanel = !!target.closest('.mega-menu-panel');

    if (!clickedTrigger && !clickedPanel) {
      this.closeDropdown();
    }
  }

  toggleMobileMenu(): void {
    if (this.mobileOpen) {
      this.closeMobileMenu();
      return;
    }

    this.openDropdown = null;
    this.mobileOpen = true;
    this.mobileOpenGroup = null;
    this.lockBodyScroll();
    this.previousFocusedElement = document.activeElement as HTMLElement | null;
    setTimeout(() => this.focusFirstMobileMenuElement());
  }

  toggleMobileGroup(key: string): void {
    this.mobileOpenGroup = this.mobileOpenGroup === key ? null : key;
  }

  closeMobileMenu(restoreFocus = true): void {
    if (!this.mobileOpen) {
      return;
    }
    this.mobileOpen = false;
    this.mobileOpenGroup = null;
    this.unlockBodyScroll();
    if (restoreFocus && this.previousFocusedElement) {
      this.previousFocusedElement.focus();
    }
    this.previousFocusedElement = null;
  }

  toggleDropdown(key: string): void {
    this.closeMobileMenu(false);
    this.openDropdown = this.openDropdown === key ? null : key;
  }

  closeDropdown(): void {
    this.openDropdown = null;
  }

  closeMenus(): void {
    this.closeMobileMenu();
    this.openDropdown = null;
  }

  isGroupActive(group: NavDropdown): boolean {
    const currentUrl = this.router.url;
    return group.links.some((link) => currentUrl === link.href || currentUrl.startsWith(`${link.href}/`));
  }

  iconPaths(icon: NavIcon): readonly string[] {
    switch (icon) {
      case 'school':
        return ['M12 14L3 9l9-5 9 5-9 5z', 'M5 10v6a7 7 0 0014 0v-6'];
      case 'build':
        return ['M16 18l6-6-6-6', 'M8 6l-6 6 6 6', 'M14 4l-4 16'];
      case 'team':
        return [
          'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2',
          'M9 7a4 4 0 100-8 4 4 0 000 8',
          'M23 21v-2a4 4 0 00-3-3.87',
          'M16 3.13a4 4 0 010 7.75',
        ];
      case 'blog':
        return ['M4 5h16', 'M4 11h16', 'M4 17h10'];
      case 'events':
        return ['M8 2v4', 'M16 2v4', 'M3 10h18', 'M5 6h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2z'];
      case 'alumni':
        return [
          'M17 20h5v-2a3 3 0 00-5.36-1.86',
          'M9 20H2v-2a3 3 0 015.36-1.86',
          'M16 7a4 4 0 11-8 0 4 4 0 018 0',
          'M12 14a5 5 0 00-4.64 3.14',
        ];
      case 'about':
        return ['M12 8h.01', 'M11 12h1v4h1', 'M12 21a9 9 0 100-18 9 9 0 000 18z'];
      case 'faq':
        return ['M8 10h.01', 'M12 10h.01', 'M16 10h.01', 'M9 16h6', 'M5 4h14a2 2 0 012 2v9a2 2 0 01-2 2H8l-3 3v-3H5a2 2 0 01-2-2V6a2 2 0 012-2z'];
      case 'contact':
        return ['M4 4h16v16H4z', 'M22 6l-10 7L2 6'];
      case 'camp':
        return ['M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z'];
      case 'product':
        return ['M4 7l8-4 8 4-8 4-8-4z', 'M4 7v10l8 4 8-4V7', 'M12 11v10'];
      case 'mentor':
        return ['M12 12a4 4 0 100-8 4 4 0 000 8z', 'M4 21c1.2-3.6 4.2-5.5 8-5.5s6.8 1.9 8 5.5', 'M18 4l2 2-2 2'];
      default:
        return ['M12 12h.01'];
    }
  }

  private lockBodyScroll(): void {
    document.body.style.overflow = 'hidden';
  }

  private unlockBodyScroll(): void {
    document.body.style.overflow = '';
  }

  private focusFirstMobileMenuElement(): void {
    const container = this.mobileMenuDialog?.nativeElement;
    if (!container) {
      return;
    }

    const firstFocusable = container.querySelector<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])');
    firstFocusable?.focus();
  }

  private trapMobileMenuFocus(event: KeyboardEvent): void {
    const container = this.mobileMenuDialog?.nativeElement;
    if (!container) {
      return;
    }

    const focusables = Array.from(
      container.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')
    );

    if (focusables.length === 0) {
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement as HTMLElement | null;

    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
      return;
    }

    if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  logout(): void {
    this.auth.logout();
    this.closeMenus();
    void this.router.navigateByUrl('/');
  }
}
