import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';

export interface AccordionItem {
  question: string;
  answer: string;
}

let nextAccordionId = 0;

/** FAQ-style disclosure list. Each instance gets unique ids for aria-controls. */
@Component({
  selector: 'app-accordion',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="accordion">
      @for (item of items(); track item.question; let i = $index) {
        <div class="accordion__item">
          <h3 class="m-0">
            <button
              type="button"
              class="accordion__trigger"
              [id]="baseId + '-trigger-' + i"
              [attr.aria-expanded]="isOpen(i)"
              [attr.aria-controls]="baseId + '-panel-' + i"
              (click)="toggle(i)"
            >
              <span>{{ item.question }}</span>
              <span class="accordion__icon" aria-hidden="true"></span>
            </button>
          </h3>
          <div
            class="accordion__panel"
            role="region"
            [id]="baseId + '-panel-' + i"
            [attr.aria-labelledby]="baseId + '-trigger-' + i"
            [class.accordion__panel--open]="isOpen(i)"
            [attr.inert]="isOpen(i) ? null : ''"
          >
            <div class="accordion__inner">
              <p class="m-0 pb-6 pr-10 text-ink-soft leading-relaxed">{{ item.answer }}</p>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }

    .accordion__item {
      border-bottom: 1px solid var(--border-subtle);
    }

    .accordion__item:first-child {
      border-top: 1px solid var(--border-subtle);
    }

    .accordion__trigger {
      display: flex;
      width: 100%;
      align-items: center;
      justify-content: space-between;
      gap: 1.5rem;
      padding: 1.4rem 0;
      border: 0;
      background: transparent;
      color: var(--ink-primary);
      font-size: 1.125rem;
      font-weight: 600;
      text-align: left;
      cursor: pointer;
    }

    .accordion__trigger:focus-visible {
      outline: 2px solid var(--border-focus);
      outline-offset: 4px;
      border-radius: 0.5rem;
    }

    .accordion__icon {
      position: relative;
      flex: 0 0 auto;
      width: 1.75rem;
      height: 1.75rem;
      border-radius: 999px;
      border: 1px solid var(--border-default);
    }

    .accordion__icon::before,
    .accordion__icon::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      width: 0.7rem;
      height: 2px;
      background: currentColor;
      transform: translate(-50%, -50%);
      transition: transform 240ms var(--ease-snap);
    }

    .accordion__icon::after {
      transform: translate(-50%, -50%) rotate(90deg);
    }

    [aria-expanded='true'] .accordion__icon::after {
      transform: translate(-50%, -50%) rotate(0deg);
    }

    .accordion__panel {
      display: grid;
      grid-template-rows: 0fr;
      transition: grid-template-rows 280ms var(--ease-snap);
    }

    .accordion__panel--open {
      grid-template-rows: 1fr;
    }

    .accordion__inner {
      overflow: hidden;
    }
  `],
})
export class AccordionComponent {
  readonly items = input.required<ReadonlyArray<AccordionItem>>();
  readonly baseId = `app-accordion-${nextAccordionId++}`;

  private readonly open = signal<ReadonlySet<number>>(new Set());

  isOpen(index: number): boolean {
    return this.open().has(index);
  }

  toggle(index: number): void {
    this.open.update((current) => {
      const next = new Set(current);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  }
}
