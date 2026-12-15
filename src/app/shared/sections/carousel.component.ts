import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, input, signal, viewChild } from '@angular/core';

/**
 * Horizontal, swipeable card row built on CSS scroll-snap (styles: `.carousel-track`
 * in global_styles.css). Prev/next buttons page by one viewport; no autoplay.
 * Project the cards as direct children.
 */
@Component({
  selector: 'app-carousel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="relative" role="region" [attr.aria-label]="label()" aria-roledescription="carousel">
      <div
        #track
        class="carousel-track"
        tabindex="0"
        [style.--carousel-item-width]="itemWidth()"
        (scroll)="updateEdges()"
      >
        <ng-content />
      </div>

      <div class="mt-6 flex items-center justify-end gap-2" [class.invisible]="atStart() && atEnd()">
        <button type="button" class="carousel-btn" [disabled]="atStart()" (click)="page(-1)" [attr.aria-label]="'Previous ' + itemName()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 18l-6-6 6-6" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </button>
        <button type="button" class="carousel-btn" [disabled]="atEnd()" (click)="page(1)" [attr.aria-label]="'Next ' + itemName()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </button>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }

    .carousel-track:focus-visible {
      outline: 2px solid var(--border-focus);
      outline-offset: 4px;
      border-radius: 1rem;
    }

    .carousel-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2.75rem;
      height: 2.75rem;
      border-radius: 999px;
      border: 1px solid var(--border-default);
      background: var(--surface-base);
      color: var(--ink-primary);
      cursor: pointer;
      transition: background-color 160ms ease, opacity 160ms ease;
    }

    .carousel-btn svg { width: 1.1rem; height: 1.1rem; }
    .carousel-btn:hover:not(:disabled) { background: var(--surface-hover); }
    .carousel-btn:disabled { opacity: 0.35; cursor: default; }
    .carousel-btn:focus-visible { outline: 2px solid var(--border-focus); outline-offset: 2px; }
  `],
})
export class CarouselComponent implements AfterViewInit, OnDestroy {
  readonly label = input.required<string>();
  /** Used in button labels, e.g. "Next story". */
  readonly itemName = input('item');
  /** CSS width of each card (flex-basis). */
  readonly itemWidth = input('min(22rem, 85%)');

  readonly atStart = signal(true);
  readonly atEnd = signal(false);

  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private resizeObserver?: ResizeObserver;

  ngAfterViewInit(): void {
    this.updateEdges();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.updateEdges());
      this.resizeObserver.observe(this.track().nativeElement);
    }
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
  }

  page(direction: 1 | -1): void {
    const el = this.track().nativeElement;
    el.scrollBy({ left: direction * el.clientWidth * 0.9 });
  }

  updateEdges(): void {
    const el = this.track().nativeElement;
    this.atStart.set(el.scrollLeft <= 4);
    this.atEnd.set(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  }
}
