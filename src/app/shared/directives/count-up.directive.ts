import { Directive, ElementRef, OnDestroy, OnInit, inject, input } from '@angular/core';

/**
 * Counts a number up from 0 when the element scrolls into view.
 * Renders the final value straight away when reduced motion is requested or
 * IntersectionObserver is unavailable.
 */
@Directive({
  selector: '[appCountUp]',
  standalone: true,
})
export class CountUpDirective implements OnInit, OnDestroy {
  readonly appCountUp = input.required<number>();
  readonly countPrefix = input('');
  readonly countSuffix = input('');
  readonly countDuration = input(1400);

  private readonly el = inject(ElementRef<HTMLElement>);
  private observer?: IntersectionObserver;
  private frame?: number;

  ngOnInit(): void {
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      this.render(this.appCountUp());
      return;
    }

    this.render(0);
    this.observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          this.observer?.disconnect();
          this.animate();
        }
      },
      { threshold: 0.4 }
    );
    this.observer.observe(this.el.nativeElement);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    if (this.frame !== undefined) {
      cancelAnimationFrame(this.frame);
    }
  }

  private animate(): void {
    const target = this.appCountUp();
    const duration = this.countDuration();
    const start = performance.now();

    const step = (now: number): void => {
      // rAF timestamps can precede performance.now(), so clamp to avoid negative counts.
      const progress = Math.min(Math.max((now - start) / duration, 0), 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      this.render(Math.round(eased * target));
      if (progress < 1) {
        this.frame = requestAnimationFrame(step);
      }
    };

    this.frame = requestAnimationFrame(step);
  }

  private render(value: number): void {
    this.el.nativeElement.textContent = `${this.countPrefix()}${value.toLocaleString('en-NG')}${this.countSuffix()}`;
  }
}
