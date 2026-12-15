import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { ToastService } from '../../../core/services/toast.service';
import { nigerianPhoneValidator } from '../../../shared/validators/phone';
import { apiErrorMessage } from '../../../shared/utils/api-error';

type Field = 'name' | 'email' | 'whatsapp';

@Component({
  selector: 'app-salary-guide',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section bg-bg-white">
      <div class="container-base max-w-3xl">
        <div class="text-center mb-8">
          <p class="overline mb-2">Resource</p>
          <h1 class="text-h1 font-bold text-text-primary mb-3">Nigeria Tech Salary Guide 2026</h1>
          <p class="text-text-muted">Get the guide by email and receive recommended next steps for your path.</p>
        </div>

        @if (status() === 'success') {
          <div class="form-elevated border border-success rounded-card p-6 text-center" role="status">
            <p class="text-text-body mb-4">Thanks. Check your email for the salary guide.</p>
            <div class="flex flex-col sm:flex-row gap-3 justify-center">
              <a routerLink="/tech-school/apply" class="btn-primary no-underline">What's your next step?</a>
              <button type="button" class="btn-secondary" (click)="startOver()">Request for someone else</button>
            </div>
          </div>
        } @else {
          <form [formGroup]="form" (ngSubmit)="submit()" class="form-elevated grid grid-cols-1 gap-5" novalidate>
            <div>
              <label for="name" class="text-sm font-medium text-text-body">Name</label>
              <input id="name" type="text" autocomplete="name" formControlName="name" class="mt-2 w-full px-4 py-3 rounded-[10px] border border-border-base" />
              @if (isInvalid('name')) {
                <p class="text-xs text-error mt-1" role="alert">Please enter your name.</p>
              }
            </div>

            <div>
              <label for="email" class="text-sm font-medium text-text-body">Email</label>
              <input id="email" type="email" autocomplete="email" formControlName="email" class="mt-2 w-full px-4 py-3 rounded-[10px] border border-border-base" />
              @if (isInvalid('email')) {
                <p class="text-xs text-error mt-1" role="alert">Please enter a valid email address.</p>
              }
            </div>

            <div>
              <label for="whatsapp" class="text-sm font-medium text-text-body">WhatsApp</label>
              <input id="whatsapp" type="tel" autocomplete="tel" formControlName="whatsapp" placeholder="0803 123 4567" class="mt-2 w-full px-4 py-3 rounded-[10px] border border-border-base" />
              @if (isInvalid('whatsapp')) {
                <p class="text-xs text-error mt-1" role="alert">Enter a valid Nigerian WhatsApp number, e.g. 0803 123 4567.</p>
              }
            </div>

            <button type="submit" [disabled]="loading()" class="btn-primary disabled:opacity-50">
              {{ loading() ? 'Submitting...' : 'Send Me the Guide' }}
            </button>
          </form>
        }
      </div>
    </section>
  `,
})
export class SalaryGuideComponent {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  readonly status = signal<'idle' | 'loading' | 'success' | 'error'>('idle');
  readonly loading = computed(() => this.status() === 'loading');

  readonly form = this.fb.nonNullable.group({
    name: this.fb.nonNullable.control('', { validators: [Validators.required, Validators.minLength(2)], updateOn: 'blur' }),
    email: this.fb.nonNullable.control('', { validators: [Validators.required, Validators.email], updateOn: 'blur' }),
    whatsapp: this.fb.nonNullable.control('', {
      validators: [Validators.required, nigerianPhoneValidator],
      updateOn: 'blur',
    }),
  });

  isInvalid(field: Field): boolean {
    const control = this.form.controls[field];
    return control.invalid && control.touched;
  }

  submit(): void {
    if (this.loading()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.status.set('loading');

    this.api
      .submitLeadMagnet({
        name: this.form.controls.name.value.trim(),
        email: this.form.controls.email.value.trim(),
        whatsapp: this.form.controls.whatsapp.value.trim(),
      })
      .subscribe({
        next: (response) => {
          if (response?.success === false) {
            this.status.set('error');
            this.toast.error(response.message?.trim() || 'Unable to send guide right now. Please try again.');
            return;
          }
          this.status.set('success');
          this.form.reset({ name: '', email: '', whatsapp: '' });
          this.toast.success('Guide request submitted. Check your email shortly.');
        },
        error: (error: unknown) => {
          this.status.set('error');
          this.toast.error(apiErrorMessage(error, 'Unable to send guide right now. Please try again.'));
        },
      });
  }

  startOver(): void {
    this.status.set('idle');
  }
}
