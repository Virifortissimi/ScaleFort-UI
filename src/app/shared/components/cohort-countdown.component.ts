import { ChangeDetectionStrategy, Component, Input, OnDestroy, OnInit, signal } from '@angular/core';

@Component({
  selector: 'app-cohort-countdown',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (!expired()) {
    <div class="flex flex-wrap items-center gap-3 text-sm text-ink-soft" [class.justify-center]="align === 'center'">
      <span class="flex items-center gap-1.5">
        <span class="w-2 h-2 bg-success rounded-full animate-pulse"></span>
        {{ label }}
      </span>
      <span class="font-semibold text-ink tabular-nums">
        {{ days() }}d {{ hours() }}h {{ minutes() }}m
      </span>
      @if (scarcityLabel) {
        <span class="tag">{{ scarcityLabel }}</span>
      } @else if (spotsRemaining > 0) {
        <span class="tag">{{ spotsRemaining }} spot{{ spotsRemaining === 1 ? '' : 's' }} left</span>
      }
    </div>
    }
  `,
})
export class CohortCountdownComponent implements OnInit, OnDestroy {
  @Input({ required: true }) nextCohortDate!: string;
  @Input() label = 'Next cohort starts in';
  @Input() spotsRemaining = 0;
  @Input() scarcityLabel = '';
  @Input() align: 'start' | 'center' = 'start';

  /** True once the date has passed; the countdown then hides instead of showing 0d 0h 0m. */
  readonly expired = signal(false);
  readonly days = signal(0);
  readonly hours = signal(0);
  readonly minutes = signal(0);

  private timer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.update();
    if (!this.expired()) {
      this.timer = setInterval(() => this.update(), 60_000);
    }
  }

  ngOnDestroy(): void {
    if (this.timer) {
      clearInterval(this.timer);
    }
  }

  private update(): void {
    const diff = new Date(this.nextCohortDate).getTime() - Date.now();
    if (!(diff > 0)) {
      this.expired.set(true);
      return;
    }

    this.days.set(Math.floor(diff / 86_400_000));
    this.hours.set(Math.floor((diff % 86_400_000) / 3_600_000));
    this.minutes.set(Math.floor((diff % 3_600_000) / 60_000));
  }
}
