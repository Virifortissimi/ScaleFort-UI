import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Section heading: eyebrow, title, optional lead and an optional "see all" link.
 * Left-aligned by default; pass align="center" for the occasional centred section.
 */
@Component({
  selector: 'app-section-head',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="section-head" [class.section-head--center]="align() === 'center'">
      <div class="section-head__text">
        @if (eyebrow()) {
          <p class="overline mb-3">{{ eyebrow() }}</p>
        }
        <h2 class="type-h1 text-ink" [id]="headingId() || null">{{ title() }}</h2>
        @if (lead()) {
          <p class="type-body-l text-ink-soft mt-4">{{ lead() }}</p>
        }
      </div>
      @if (actionLabel() && actionLink()) {
        <a [routerLink]="actionLink()" class="section-head__action no-underline">
          {{ actionLabel() }} <span aria-hidden="true">→</span>
        </a>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }

    .section-head {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1.25rem 3rem;
      margin-bottom: clamp(2rem, 4vw, 3.5rem);
    }

    .section-head__text {
      max-width: 46rem;
    }

    .section-head--center {
      justify-content: center;
      text-align: center;
    }

    .section-head--center .section-head__text {
      margin-inline: auto;
    }

    .section-head__action {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-weight: 600;
      color: var(--ink-primary);
      border-bottom: 2px solid var(--green-500);
      padding-bottom: 0.15rem;
      white-space: nowrap;
      transition: gap 200ms var(--ease-snap);
    }

    .section-head__action:hover {
      gap: 0.65rem;
    }
  `],
})
export class SectionHeadComponent {
  readonly eyebrow = input<string>();
  readonly title = input.required<string>();
  readonly lead = input<string>();
  readonly align = input<'left' | 'center'>('left');
  readonly actionLabel = input<string>();
  readonly actionLink = input<string>();
  readonly headingId = input<string>();
}
