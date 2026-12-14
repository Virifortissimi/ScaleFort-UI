import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section">
      <div class="container-base max-w-3xl text-center">
        <p class="overline mb-4">Error 404</p>
        <h1 class="type-display text-ink m-0">Page not found</h1>
        <p class="type-body-l text-ink-soft mt-6">
          The page you were looking for has moved or no longer exists. Here are some good places to continue.
        </p>

        <div class="mt-10 grid gap-4 text-left sm:grid-cols-3">
          @for (link of links; track link.path) {
            <a [routerLink]="link.path" class="block rounded-card border border-line bg-surface-raised p-5 no-underline transition hover:border-line-strong hover:shadow-card-hover">
              <span class="block font-semibold text-ink">{{ link.label }}</span>
              <span class="mt-1 block text-sm text-ink-soft">{{ link.hint }}</span>
            </a>
          }
        </div>

        <div class="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <a routerLink="/" class="btn-primary btn-lg no-underline">Back to home</a>
          <a routerLink="/contact" class="btn-secondary btn-lg no-underline">Contact us</a>
        </div>
      </div>
    </section>
  `,
})
export class NotFoundComponent {
  protected readonly links = [
    { path: '/tech-school', label: 'Tech School', hint: '.NET, Frontend and Coding with AI' },
    { path: '/it-services', label: 'IT Services', hint: 'Web, API and cloud delivery' },
    { path: '/corporate-training', label: 'Corporate Training', hint: 'Upskill your team' },
  ];
}
