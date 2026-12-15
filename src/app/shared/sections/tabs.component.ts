import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  TemplateRef,
  contentChildren,
  input,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';

let nextTabsId = 0;

/** One panel inside <app-tabs>. Its content is rendered only while selected. */
@Component({
  selector: 'app-tab',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-template><ng-content /></ng-template>`,
})
export class TabComponent {
  readonly label = input.required<string>();
  readonly content = viewChild.required(TemplateRef);
}

/**
 * Accessible tabs (WAI-ARIA tabs pattern, automatic activation):
 * Left/Right arrows move between tabs, Home/End jump to the first/last tab.
 */
@Component({
  selector: 'app-tabs',
  standalone: true,
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="tabs__list" role="tablist" [attr.aria-label]="label()">
      @for (tab of tabs(); track tab.label(); let i = $index) {
        <button
          #tabButton
          type="button"
          role="tab"
          class="tabs__tab"
          [id]="baseId + '-tab-' + i"
          [attr.aria-selected]="active() === i"
          [attr.aria-controls]="baseId + '-panel'"
          [attr.tabindex]="active() === i ? 0 : -1"
          (click)="select(i)"
          (keydown)="onKeydown($event, i)"
        >
          {{ tab.label() }}
        </button>
      }
    </div>

    @if (tabs()[active()]; as tab) {
      <div
        class="tabs__panel"
        role="tabpanel"
        tabindex="0"
        [id]="baseId + '-panel'"
        [attr.aria-labelledby]="baseId + '-tab-' + active()"
      >
        <ng-container [ngTemplateOutlet]="tab.content()" />
      </div>
    }
  `,
  styles: [`
    :host { display: block; }

    .tabs__list {
      display: flex;
      gap: 0.5rem;
      overflow-x: auto;
      scrollbar-width: none;
      padding: 0.35rem;
      margin-bottom: 2rem;
      width: fit-content;
      max-width: 100%;
      border: 1px solid var(--border-subtle);
      border-radius: 999px;
      background: var(--surface-raised);
    }

    .tabs__list::-webkit-scrollbar { display: none; }

    .tabs__tab {
      flex: 0 0 auto;
      padding: 0.7rem 1.25rem;
      border: 0;
      border-radius: 999px;
      background: transparent;
      color: var(--ink-secondary);
      font-weight: 600;
      font-size: 0.95rem;
      white-space: nowrap;
      cursor: pointer;
      transition: background-color 180ms var(--ease-snap), color 180ms var(--ease-snap);
    }

    .tabs__tab:hover { color: var(--ink-primary); }

    .tabs__tab[aria-selected='true'] {
      background: var(--ink-primary);
      color: var(--surface-base);
    }

    .tabs__tab:focus-visible,
    .tabs__panel:focus-visible {
      outline: 2px solid var(--border-focus);
      outline-offset: 3px;
    }

    .tabs__panel {
      animation: tabIn 320ms var(--ease-snap);
      border-radius: 1rem;
    }

    @keyframes tabIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: none; }
    }
  `],
})
export class TabsComponent {
  readonly label = input.required<string>();
  readonly tabs = contentChildren(TabComponent);
  readonly active = signal(0);
  readonly baseId = `app-tabs-${nextTabsId++}`;

  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('tabButton');

  select(index: number): void {
    this.active.set(index);
  }

  onKeydown(event: KeyboardEvent, index: number): void {
    const count = this.tabs().length;
    const targets: Record<string, number> = {
      ArrowRight: (index + 1) % count,
      ArrowLeft: (index - 1 + count) % count,
      Home: 0,
      End: count - 1,
    };

    const next = targets[event.key];
    if (next === undefined) {
      return;
    }

    event.preventDefault();
    this.select(next);
    this.buttons()[next]?.nativeElement.focus();
  }
}
