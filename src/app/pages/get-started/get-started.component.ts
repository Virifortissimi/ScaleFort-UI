import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, HostListener, OnDestroy, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgClass } from '@angular/common';
import { ApiService, EnrolmentPayload, PricingDetails } from '../../core/services/api.service';
import { AnalyticsService } from '../../core/services/analytics.service';
import { ReferralService } from '../../core/services/referral.service';
import { ToastService } from '../../core/services/toast.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { debounceTime } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TECH_SCHOOL_TRACKS, normalizeTrackName } from '../../shared/data/tracks.data';
import { nigerianPhoneValidator } from '../../shared/validators/phone';
import { VAT_LABEL, naira, vatOn, withVat } from '../../shared/data/vat';

type PaymentPlan = 'full' | 'instalment' | 'secure_slot';

const APPLICATION_DRAFT_KEY = 'scalefort-tech-school-application-draft-v1';

interface PaymentPlanSummary {
  title: string;
  dueNow: number;
  balance: string;
  note: string;
}

const PLAN_SUMMARIES: Record<PaymentPlan, PaymentPlanSummary> = {
  full: {
    title: 'Full Payment',
    dueNow: 300000,
    balance: 'No balance outstanding',
    note: 'Fastest path to final enrolment confirmation.',
  },
  instalment: {
    title: 'Instalment',
    dueNow: 150000,
    balance: 'NGN 150,000 + VAT within 2 months',
    note: 'Same programme access with split payment.',
  },
  secure_slot: {
    title: 'Secure Slot',
    dueNow: 50000,
    balance: 'Remaining tuition coordinated with admissions',
    note: 'Best when you want to reserve a seat immediately.',
  },
};

@Component({
  selector: 'app-get-started',
  standalone: true,
  imports: [ReactiveFormsModule, NgClass],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="apply">
      <div class="container-base apply__wrap">
        <header class="apply__head">
          <p class="apply__eyebrow"><span class="apply__dot" aria-hidden="true"></span>Tech School · 2027 cohorts</p>
          <h1 class="apply__title">Apply to Scalefort Tech School</h1>
          <p class="apply__lead">One short form. Pick your track and payment plan, then pay securely with Paystack. Our admissions team reviews every application and responds within 24–48 hours.</p>
          <ul class="apply__facts" aria-label="Programme at a glance">
            <li>Starts 6 February 2027</li>
            <li>3 months training + 3 months internship</li>
            <li>100% remote, live classes</li>
          </ul>
        </header>

        @if (status() === 'success') {
          <div class="apply__banner apply__banner--ok" role="status">
            <strong>Application received.</strong> Our admissions team has your details and will contact you with next steps.
          </div>
        }
        @if (status() === 'preparing_payment') {
          <div class="apply__banner" role="status">
            <strong>Preparing payment…</strong> Hold on while we set up your Paystack checkout.
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="submit()" novalidate class="apply__grid">
          <div class="apply__main">
            <!-- 1. About you -->
            <fieldset class="apply__section">
              <legend class="apply__legend"><span class="apply__num">1</span>About you</legend>
              <div class="apply__fields">
                <div class="apply__field apply__field--wide">
                  <label for="name">Full Name</label>
                  <input id="name" type="text" formControlName="name" autocomplete="name" placeholder="Your full name" [attr.aria-invalid]="isInvalid('name')" />
                  @if (isInvalid('name')) { <p class="apply__error" role="alert">Please enter your full name (2-100 characters).</p> }
                </div>
                <div class="apply__field">
                  <label for="email">Email</label>
                  <input id="email" type="email" formControlName="email" autocomplete="email" placeholder="you@example.com" [attr.aria-invalid]="isInvalid('email')" />
                  @if (isInvalid('email')) { <p class="apply__error" role="alert">Please enter a valid email address.</p> }
                </div>
                <div class="apply__field">
                  <label for="phone">Phone</label>
                  <input id="phone" type="tel" formControlName="phone" autocomplete="tel" placeholder="0803 123 4567" [attr.aria-invalid]="isInvalid('phone')" />
                  @if (isInvalid('phone')) { <p class="apply__error" role="alert">Enter a valid Nigerian mobile number, e.g. 0803 123 4567.</p> }
                </div>
                <div class="apply__field">
                  <label for="whatsapp">WhatsApp Number <span class="apply__opt">(optional)</span></label>
                  <input id="whatsapp" type="tel" formControlName="whatsapp" placeholder="If different from your phone" [attr.aria-invalid]="isInvalid('whatsapp')" />
                  @if (isInvalid('whatsapp')) { <p class="apply__error" role="alert">Enter a valid Nigerian WhatsApp number, or leave it blank.</p> }
                </div>
                <div class="apply__field">
                  <label for="occupation">Current Occupation</label>
                  <input id="occupation" type="text" formControlName="occupation" autocomplete="organization-title" placeholder="e.g. Student, Accountant" [attr.aria-invalid]="isInvalid('occupation')" />
                  @if (isInvalid('occupation')) { <p class="apply__error" role="alert">Please enter your current occupation.</p> }
                </div>
                <div class="apply__field apply__field--wide">
                  <label for="experience">Experience Level</label>
                  <select id="experience" formControlName="experience" [attr.aria-invalid]="isInvalid('experience')">
                    <option value="">Select level</option>
                    <option value="beginner">Beginner: new to coding</option>
                    <option value="intermediate">Intermediate: built a few projects</option>
                    <option value="advanced">Advanced: working in tech</option>
                  </select>
                  @if (isInvalid('experience')) { <p class="apply__error" role="alert">Please choose your experience level.</p> }
                </div>
              </div>
            </fieldset>

            <!-- 2. Track -->
            <fieldset class="apply__section">
              <legend class="apply__legend"><span class="apply__num">2</span>Preferred Track</legend>
              <div class="apply__choices apply__choices--3">
                @for (t of trackOptions; track t.title) {
                  <label class="choice" [class.is-selected]="form.controls.track.value === t.title">
                    <input type="radio" class="sr-only" formControlName="track" [value]="t.title" />
                    <span class="choice__swatch" [ngClass]="'choice__swatch--' + t.slug" aria-hidden="true"></span>
                    <span class="choice__title">{{ t.title }}</span>
                    <span class="choice__body">{{ t.tags.slice(0, 3).join(' · ') }}</span>
                  </label>
                }
              </div>
              @if (isInvalid('track')) { <p class="apply__error" role="alert">Please select a track.</p> }
            </fieldset>

            <!-- 3. Payment plan -->
            <fieldset class="apply__section">
              <legend class="apply__legend"><span class="apply__num">3</span>Payment Plan</legend>
              <div class="apply__choices apply__choices--3">
                @for (p of planOptions; track p.value) {
                  <label class="choice" [class.is-selected]="form.controls.plan.value === p.value">
                    <input type="radio" class="sr-only" formControlName="plan" [value]="p.value" />
                    <span class="choice__title">{{ p.title }}</span>
                    <span class="choice__price">{{ formatNaira(p.dueNow) }} <small>+ VAT, {{ p.when }}</small></span>
                    <span class="choice__body">{{ p.detail }}</span>
                  </label>
                }
              </div>

              <details class="apply__more" [open]="!!form.controls.referralId.value || !!form.controls.referral.value">
                <summary>Have a referral code, or want to tell us how you heard about us?</summary>
                <div class="apply__fields">
                  <div class="apply__field">
                    <label for="referral">How did you hear about us? <span class="apply__opt">(optional)</span></label>
                    <input id="referral" type="text" formControlName="referral" placeholder="e.g. Instagram, a friend" />
                  </div>
                  <div class="apply__field">
                    <label for="referralId">Referral ID <span class="apply__opt">(optional)</span></label>
                    <div class="apply__inline">
                      <input id="referralId" type="text" formControlName="referralId" (blur)="validateReferralId()" placeholder="Enter referral code" />
                      <button type="button" class="btn-secondary" (click)="validateReferralId()" [disabled]="!form.controls.referralId.value || referralValidationStatus() === 'checking'">
                        {{ referralValidationStatus() === 'checking' ? 'Checking...' : 'Validate' }}
                      </button>
                    </div>
                    @if (referralValidationStatus() === 'valid') { <p class="apply__ok" role="status">Referral ID is valid.</p> }
                    @if (referralValidationStatus() === 'invalid') { <p class="apply__error" role="alert">Referral ID is invalid. Please check and try again.</p> }
                  </div>
                </div>
              </details>
            </fieldset>
          </div>

          <aside class="apply__aside">
            <article class="summary">
              <p class="summary__eyebrow">Your application</p>
              <dl class="summary__list">
                <div><dt>Track</dt><dd>{{ form.controls.track.value || 'Not selected yet' }}</dd></div>
                <div><dt>Plan</dt><dd>{{ planSummary().title }}</dd></div>
                <div><dt>Balance</dt><dd>{{ planSummary().balance }}</dd></div>
              </dl>
              <dl class="summary__list summary__list--money">
                <div><dt>Subtotal</dt><dd>{{ formatNaira(planSummary().dueNow) }}</dd></div>
                <div><dt>VAT ({{ vatLabel }})</dt><dd>{{ formatNaira(vatOn(planSummary().dueNow)) }}</dd></div>
              </dl>
              <div class="summary__due">
                <span>Due now</span>
                <strong>{{ formatNaira(withVat(planSummary().dueNow)) }}</strong>
              </div>

              @if (status() === 'error') {
                <p class="apply__error apply__error--box" role="alert">We couldn't submit your application right now. Please try again.</p>
              }

              <button type="submit" [disabled]="loading() || status() === 'preparing_payment'" [attr.aria-busy]="loading() || status() === 'preparing_payment'" class="btn-primary summary__submit disabled:opacity-50 disabled:cursor-not-allowed">
                {{ loading() ? 'Submitting...' : status() === 'preparing_payment' ? 'Preparing Payment...' : 'Submit & Continue to Payment' }}
              </button>

              <ul class="summary__trust">
                @for (item of trustSignals; track item) { <li>{{ item }}</li> }
              </ul>
              @if (lastSavedAt()) {
                <p class="summary__saved" role="status">Draft saved at {{ lastSavedAt() }}</p>
              }
            </article>
          </aside>
        </form>
      </div>
    </section>

    @if (paymentModalOpen() && paymentIframeUrl()) {
      <div class="payment-overlay" (click)="onOverlayClick($event)">
        <div class="payment-dialog" role="dialog" aria-modal="true" aria-labelledby="tech-school-payment-title" tabindex="-1">
          <div class="payment-header">
            <h3 id="tech-school-payment-title" class="text-base font-semibold m-0">Pay with Paystack</h3>
            <div class="flex items-center gap-2">
              <button
                type="button"
                class="btn-primary !px-3 !py-2 text-xs"
                [disabled]="paymentVerificationStatus() === 'verifying'"
                (click)="verifyPaymentAndContinue()"
              >
                {{ paymentVerificationStatus() === 'verifying' ? 'Verifying...' : 'I have completed payment' }}
              </button>
              <button type="button" (click)="closePaymentModal()" class="text-text-muted hover:text-text-primary text-2xl leading-none px-2" aria-label="Close payment modal">&times;</button>
            </div>
          </div>
          <div class="payment-hint px-4 py-2 text-xs">
            Complete checkout in Paystack, then click "I have completed payment" to verify and continue.
          </div>
          <iframe class="w-full h-[calc(82svh-97px)]" [src]="paymentIframeUrl()" title="Paystack Checkout"></iframe>
        </div>
      </div>
    }
  `,
  styles: [`
    :host {
      display: block;
    }

    .apply { padding-block: 120px 96px; }
    .apply__head { max-width: 46rem; margin-bottom: 2.5rem; }
    .apply__eyebrow {
      display: inline-flex; align-items: center; gap: 0.55rem; margin: 0 0 1.1rem;
      padding: 0.4rem 0.9rem; border: 1px solid var(--border-default); border-radius: 999px;
      font-size: 0.82rem; font-weight: 600; color: var(--ink-secondary);
    }
    .apply__dot { width: 0.5rem; height: 0.5rem; border-radius: 999px; background: var(--green-500); }
    .apply__title {
      margin: 0; font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-weight: 800;
      font-size: clamp(2.2rem, 4.4vw, 3.4rem); line-height: 1.02; letter-spacing: -0.04em; color: var(--ink-primary);
    }
    .apply__lead { margin: 1rem 0 0; font-size: 1.05rem; line-height: 1.6; color: var(--ink-secondary); }
    .apply__facts { display: flex; flex-wrap: wrap; gap: 0.5rem; margin: 1.25rem 0 0; padding: 0; list-style: none; }
    .apply__facts li {
      padding: 0.35rem 0.8rem; border-radius: 999px; background: var(--surface-subtle);
      font-size: 0.82rem; font-weight: 600; color: var(--ink-primary);
    }
    .apply__banner {
      margin-bottom: 1.5rem; padding: 1rem 1.25rem; border-radius: 1rem;
      border: 1px solid var(--border-default); background: var(--surface-subtle); color: var(--ink-primary);
    }
    .apply__banner--ok { border-color: var(--green-500); background: var(--green-50); color: #ffffff; }

    .apply__grid { display: grid; grid-template-columns: minmax(0, 1fr) 22rem; gap: 2rem; align-items: start; }
    .apply__main { display: grid; gap: 1.25rem; }
    .apply__section {
      margin: 0; padding: 1.75rem; min-width: 0;
      border: 1px solid var(--border-subtle); border-radius: 1.5rem; background: var(--surface-base);
    }
    .apply__legend {
      display: flex; align-items: center; gap: 0.75rem; float: left; width: 100%; margin: 0 0 1.4rem; padding: 0;
      font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-size: 1.3rem; font-weight: 700;
      letter-spacing: -0.02em; color: var(--ink-primary);
    }
    .apply__legend + * { clear: both; }
    .apply__num {
      display: grid; place-items: center; width: 2rem; height: 2rem; border-radius: 0.6rem;
      background: var(--ink-primary); color: var(--surface-base); font-size: 0.95rem; font-weight: 800;
    }
    .apply__fields { display: grid; grid-template-columns: 1fr 1fr; gap: 1.1rem 1rem; }
    .apply__field { display: flex; flex-direction: column; gap: 0.45rem; min-width: 0; }
    .apply__field--wide { grid-column: 1 / -1; }
    .apply__field label { font-size: 0.88rem; font-weight: 600; color: var(--ink-primary); }
    .apply__opt { font-weight: 400; color: var(--ink-tertiary); }
    .apply__field input, .apply__field select {
      width: 100%; padding: 0.8rem 1rem; border-radius: 0.8rem;
      border: 1px solid var(--border-default); background: var(--surface-base);
      color: var(--ink-primary); font-size: 1rem; transition: border-color 150ms ease;
    }
    .apply__field input:hover, .apply__field select:hover { border-color: var(--ink-tertiary); }
    .apply__field input:focus-visible, .apply__field select:focus-visible { outline: 2px solid var(--green-500); outline-offset: 1px; border-color: var(--green-500); }
    .apply__field [aria-invalid='true'] { border-color: var(--error, #ef4444); }
    .apply__error { margin: 0; font-size: 0.8rem; color: var(--error, #ef4444); }
    .apply__error--box { margin-top: 1rem; }
    .apply__ok { margin: 0; font-size: 0.8rem; color: var(--green-600); }
    .apply__inline { display: flex; gap: 0.5rem; }
    .apply__inline .btn-secondary { flex: none; }

    .apply__choices { display: grid; gap: 0.75rem; }
    .apply__choices--3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .choice {
      position: relative; display: flex; flex-direction: column; gap: 0.35rem; padding: 1.1rem;
      border: 1.5px solid var(--border-subtle); border-radius: 1rem; background: var(--surface-base);
      cursor: pointer; transition: border-color 150ms ease, background-color 150ms ease;
    }
    .choice:hover { border-color: var(--ink-tertiary); }
    .choice:has(input:focus-visible) { outline: 2px solid var(--green-500); outline-offset: 2px; }
    .choice.is-selected { border-color: var(--ink-primary); background: var(--surface-subtle); }
    .choice.is-selected::after {
      content: '✓'; position: absolute; top: 0.85rem; right: 0.85rem; display: grid; place-items: center;
      width: 1.4rem; height: 1.4rem; border-radius: 999px; background: var(--green-500); color: #ffffff;
      font-size: 0.8rem; font-weight: 800;
    }
    .choice__swatch { width: 1.75rem; height: 0.4rem; border-radius: 999px; margin-bottom: 0.35rem; }
    .choice__swatch--dotnet { background: #f59e0b; }
    .choice__swatch--frontend { background: #0a7a3f; }
    .choice__swatch--coding-with-ai { background: #f43f5e; }
    .choice__title { padding-right: 1.6rem; font-weight: 700; color: var(--ink-primary); line-height: 1.25; }
    .choice__price { font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-size: 1.25rem; font-weight: 800; letter-spacing: -0.02em; color: var(--ink-primary); }
    .choice__price small { font-family: 'DM Sans', sans-serif; font-size: 0.78rem; font-weight: 500; letter-spacing: 0; color: var(--ink-tertiary); }
    .choice__body { font-size: 0.82rem; line-height: 1.45; color: var(--ink-tertiary); }

    .apply__more { margin-top: 1.25rem; padding-top: 1.1rem; border-top: 1px solid var(--border-subtle); }
    .apply__more summary { cursor: pointer; font-size: 0.9rem; font-weight: 600; color: var(--ink-primary); }
    .apply__more[open] summary { margin-bottom: 1rem; }

    .apply__aside { position: sticky; top: 92px; }
    .summary { padding: 1.5rem; border-radius: 1.5rem; background: var(--ink-primary); color: var(--surface-base); }
    .summary__eyebrow { margin: 0 0 1rem; font-size: 0.72rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; opacity: 0.65; }
    .summary__list { display: grid; gap: 0.7rem; margin: 0; }
    .summary__list div { display: flex; justify-content: space-between; gap: 1rem; font-size: 0.9rem; }
    .summary__list dt { opacity: 0.65; }
    .summary__list dd { margin: 0; font-weight: 600; text-align: right; }
    .summary__list--money { margin-top: 1rem; padding-top: 1rem; border-top: 1px solid color-mix(in srgb, currentColor 18%, transparent); }
    .summary__due {
      display: flex; align-items: baseline; justify-content: space-between; margin-top: 1.1rem; padding-top: 1.1rem;
      border-top: 1px solid color-mix(in srgb, currentColor 18%, transparent);
    }
    .summary__due span { font-size: 0.9rem; opacity: 0.75; }
    .summary__due strong { font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-size: 1.9rem; font-weight: 800; letter-spacing: -0.03em; }
    .summary__submit { width: 100%; margin-top: 1.25rem; }
    .summary__trust { margin: 1.1rem 0 0; padding: 0; list-style: none; display: grid; gap: 0.45rem; font-size: 0.78rem; opacity: 0.7; }
    .summary__trust li::before { content: '✓ '; color: var(--green-500); font-weight: 800; }
    .summary__saved { margin: 0.9rem 0 0; font-size: 0.75rem; opacity: 0.6; }
    .summary .apply__error { color: #fca5a5; }

    @media (max-width: 1024px) {
      .apply__grid { grid-template-columns: 1fr; }
      .apply__aside { position: static; }
    }
    @media (max-width: 640px) {
      .apply { padding-block: 100px 72px; }
      .apply__section { padding: 1.25rem; border-radius: 1.25rem; }
      .apply__fields, .apply__choices--3 { grid-template-columns: 1fr; }
      .apply__inline { flex-direction: column; }
    }

    .payment-overlay {
      position: fixed;
      inset: 0;
      z-index: 5000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      background: rgba(15, 23, 42, 0.58);
    }

    .payment-dialog {
      width: min(100%, 48rem);
      height: min(82svh, 44rem);
      overflow: hidden;
      border-radius: 8px;
      background: var(--surface-raised, #ffffff);
      color: var(--ink-primary);
      box-shadow: 0 28px 90px rgba(15, 23, 42, 0.28);
      outline: none;
    }

    .payment-hint {
      border-bottom: 1px solid var(--border-default);
      background: var(--surface-subtle);
      color: var(--ink-secondary);
    }

    .payment-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.75rem 1rem;
      border-bottom: 1px solid var(--border-default);
    }

    @media (max-width: 640px) {
      .payment-overlay {
        padding: 0;
      }

      .payment-dialog {
        width: calc(100% - 1rem);
        height: min(88svh, 44rem);
      }

      .payment-header {
        align-items: flex-start;
        flex-direction: column;
      }
    }
  `],
})
export class GetStartedComponent implements OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  private readonly analytics = inject(AnalyticsService);
  private readonly referralService = inject(ReferralService);
  private readonly toast = inject(ToastService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Pending timers (payment polling); cleared when the page is left. */
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  private destroyed = false;
  /** The application already created for this exact payload, so reopening checkout does not duplicate it. */
  private submittedApplication: { id: string; signature: string } | null = null;
  private focusBeforeModal: HTMLElement | null = null;

  readonly trackOptions = TECH_SCHOOL_TRACKS;
  readonly planOptions: ReadonlyArray<{ value: PaymentPlan; title: string; dueNow: number; when: string; detail: string }> = [
    { value: 'full', title: 'Full Payment', dueNow: 300000, when: 'once', detail: 'Pay once. No balance to track afterwards.' },
    { value: 'instalment', title: 'Instalment', dueNow: 150000, when: 'upfront', detail: 'Pay the other NGN 150,000 within 2 months of starting.' },
    { value: 'secure_slot', title: 'Secure Slot', dueNow: 50000, when: 'today', detail: 'Reserve your seat now; admissions helps with the rest.' },
  ];
  readonly trustSignals: ReadonlyArray<string> = [
    `Prices exclude VAT; ${VAT_LABEL} VAT is added at checkout.`,
    'Payments are processed securely via Paystack (PCI-compliant).',
    'You can verify your payment status before confirmation.',
    'Your answers are saved on this device as you type.',
  ];
  readonly status = signal<'idle' | 'loading' | 'success' | 'error' | 'preparing_payment'>('idle');
  readonly loading = computed(() => this.status() === 'loading');
  readonly referralValidationStatus = signal<'idle' | 'checking' | 'valid' | 'invalid'>('idle');
  readonly lastSavedAt = signal<string | null>(null);
  readonly paymentModalOpen = signal(false);
  readonly paymentIframeUrl = signal<SafeResourceUrl | null>(null);
  readonly paymentVerificationStatus = signal<'idle' | 'verifying'>('idle');
  readonly currentApplicationId = signal<string | null>(null);
  readonly currentPaymentReference = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: this.fb.nonNullable.control('', { validators: [Validators.required, Validators.minLength(2), Validators.maxLength(100)], updateOn: 'blur' }),
    email: this.fb.nonNullable.control('', { validators: [Validators.required, Validators.email], updateOn: 'blur' }),
    phone: this.fb.nonNullable.control('', { validators: [Validators.required, nigerianPhoneValidator], updateOn: 'blur' }),
    whatsapp: this.fb.nonNullable.control('', { validators: [nigerianPhoneValidator], updateOn: 'blur' }),
    occupation: this.fb.nonNullable.control('', { validators: [Validators.required], updateOn: 'blur' }),
    experience: this.fb.nonNullable.control('', { validators: [Validators.required], updateOn: 'change' }),
    track: this.fb.nonNullable.control('', { validators: [Validators.required], updateOn: 'change' }),
    plan: this.fb.nonNullable.control<PaymentPlan>('full', { validators: [Validators.required], updateOn: 'change' }),
    referral: this.fb.nonNullable.control('', { updateOn: 'blur' }),
    referralId: this.fb.nonNullable.control('', { updateOn: 'blur' }),
  });

  constructor() {
    this.restoreDraft();
    this.applyRoutePresets();
    this.form.valueChanges.pipe(debounceTime(300), takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.persistDraft();
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.timers.forEach((id) => clearTimeout(id));
    this.timers.clear();
    if (this.paymentModalOpen()) {
      this.unlockPageScroll();
    }
  }

  /** Save straight away if the page is refreshed or closed inside the autosave debounce window. */
  @HostListener('window:pagehide')
  onPageHide(): void {
    if (this.status() !== 'success') {
      this.persistDraft();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closePaymentModal();
  }

  onOverlayClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closePaymentModal();
    }
  }

  isInvalid(field: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[field];
    return control.invalid && control.touched;
  }

  planSummary(): PaymentPlanSummary {
    return PLAN_SUMMARIES[this.form.controls.plan.value];
  }

  formatNaira(amount: number): string {
    return naira(amount);
  }

  readonly vatLabel = VAT_LABEL;
  readonly vatOn = vatOn;
  readonly withVat = withVat;

  submit(): void {
    if (this.loading() || this.status() === 'preparing_payment') {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      // Take the applicant to the first field that needs attention.
      setTimeout(() => {
        const first = this.host.nativeElement.querySelector<HTMLElement>('input.ng-invalid, select.ng-invalid');
        first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        first?.focus({ preventScroll: true });
      });
      return;
    }

    const manualReferralId = this.form.controls.referralId.value.trim();
    if (manualReferralId && this.referralValidationStatus() !== 'valid') {
      this.toast.error('Please validate the referral ID before submitting.');
      return;
    }
    const savedReferralId = this.referralService.getReferralCode().trim();
    const referralId = manualReferralId || savedReferralId || undefined;
    const allowFallbackReferralDiscount = Boolean(manualReferralId && this.referralValidationStatus() === 'valid');

    this.currentPaymentReference.set(null);
    this.paymentVerificationStatus.set('idle');

    const payload: EnrolmentPayload = {
      name: this.form.controls.name.value,
      email: this.form.controls.email.value,
      phone: this.form.controls.phone.value,
      whatsapp: this.form.controls.whatsapp.value || undefined,
      occupation: this.form.controls.occupation.value,
      experience: this.form.controls.experience.value,
      track: this.form.controls.track.value,
      plan: this.form.controls.plan.value,
      referral: referralId,
    };

    // Reopening checkout for an unchanged application must not create a duplicate record.
    const signature = JSON.stringify(payload);
    if (this.submittedApplication?.signature === signature) {
      this.status.set('preparing_payment');
      this.preparePaymentAndOpenCheckout(this.submittedApplication.id, payload, allowFallbackReferralDiscount);
      return;
    }

    this.currentApplicationId.set(null);
    this.status.set('loading');

    this.api.submitEnrolment(payload).subscribe({
      next: (response) => {
        const applicationId = response.data?.applicationId;
        if (!applicationId) {
          this.status.set('error');
          this.toast.error('Application submitted but payment setup failed. Please contact support.');
          return;
        }

        this.submittedApplication = { id: applicationId, signature };
        this.status.set('preparing_payment');
        this.preparePaymentAndOpenCheckout(applicationId, payload, allowFallbackReferralDiscount);
      },
      error: () => {
        this.status.set('error');
        this.toast.error("We couldn't submit your application right now. Please try again.");
      },
    });
  }

  verifyPaymentAndContinue(): void {
    const applicationId = this.currentApplicationId();
    const reference = this.currentPaymentReference();

    if (!applicationId || !reference) {
      this.toast.error('Missing payment reference. Please restart your payment.');
      return;
    }

    this.paymentVerificationStatus.set('verifying');

    this.api.verifyPaystackPayment(reference).subscribe({
      next: () => {
        this.pollPaymentStatus(applicationId, 8);
      },
      error: () => {
        // Verification can be temporarily delayed; keep checking status before failing.
        this.pollPaymentStatus(applicationId, 8);
      },
    });
  }

  validateReferralId(showErrorToast = true): void {
    const referralId = this.form.controls.referralId.value.trim();
    if (!referralId) {
      this.referralValidationStatus.set('idle');
      return;
    }

    this.referralValidationStatus.set('checking');
    this.api.validateReferralId(referralId).subscribe({
      next: (isValid) => {
        this.referralValidationStatus.set(isValid ? 'valid' : 'invalid');
      },
      error: () => {
        this.referralValidationStatus.set('invalid');
        if (showErrorToast) {
          this.toast.error('Unable to validate referral ID right now.');
        }
      },
    });
  }

  closePaymentModal(): void {
    if (!this.paymentModalOpen()) {
      return;
    }
    this.paymentModalOpen.set(false);
    this.paymentIframeUrl.set(null);
    this.paymentVerificationStatus.set('idle');
    this.unlockPageScroll();
    this.focusBeforeModal?.focus();
    this.focusBeforeModal = null;
  }

  private schedule(fn: () => void, ms: number): void {
    if (this.destroyed) {
      return;
    }
    const id = setTimeout(() => {
      this.timers.delete(id);
      if (!this.destroyed) {
        fn();
      }
    }, ms);
    this.timers.add(id);
  }

  private pollPaymentStatus(applicationId: string, remainingAttempts: number): void {
    if (this.destroyed) {
      return;
    }
    this.api.getPaymentStatus(applicationId).subscribe({
      next: (statusResponse) => {
        if (statusResponse.success && statusResponse.data?.isPaid) {
          this.paymentVerificationStatus.set('idle');
          this.status.set('success');
          this.clearDraft();
          this.closePaymentModal();
          this.toast.success('Payment verified successfully.');
          this.router.navigate(['/payment/success'], {
            queryParams: { applicationId },
            state: { paymentStatus: statusResponse.data },
          });
          return;
        }

        if (remainingAttempts > 0) {
          this.schedule(() => this.pollPaymentStatus(applicationId, remainingAttempts - 1), 2000);
          return;
        }

        this.paymentVerificationStatus.set('idle');
        this.toast.error('Payment not confirmed yet. Please wait a bit and click "I have completed payment" again.');
      },
      error: () => {
        if (remainingAttempts > 0) {
          this.schedule(() => this.pollPaymentStatus(applicationId, remainingAttempts - 1), 2000);
          return;
        }

        this.paymentVerificationStatus.set('idle');
        this.toast.error('Unable to confirm payment right now. Please try again.');
      },
    });
  }

  private preparePaymentAndOpenCheckout(applicationId: string, payload: EnrolmentPayload, allowFallbackReferralDiscount: boolean): void {
    const referralId = payload.referral?.trim() || undefined;
    const hasReferral = Boolean(referralId);
    const fallbackAmount = this.amountForPlan(payload.plan, undefined, hasReferral && allowFallbackReferralDiscount);

    this.api.getPricing(referralId).subscribe({
      next: (pricing) => {
        const amount = this.amountForPlan(payload.plan, pricing, hasReferral);
        this.initializePaystackCheckout(applicationId, payload, amount);
      },
      error: () => {
        this.initializePaystackCheckout(applicationId, payload, fallbackAmount);
      },
    });
  }

  private initializePaystackCheckout(applicationId: string, payload: EnrolmentPayload, amount: number): void {
    const regularAmount = this.amountForPlan(payload.plan);
    if (amount < regularAmount) {
      this.toast.info(`Referral discount applied. You will pay NGN ${amount.toLocaleString('en-NG')}.`);
    }

    {
      this.api
        .initializePaystackPayment(applicationId, {
          customerEmail: payload.email,
          amount,
          currency: 'NGN',
          orderReference: `SCF-${Date.now()}`,
        })
        .subscribe({
          next: (payment) => {
            const trustedPaymentUrl = this.toTrustedPaystackUrl(payment.authorizationUrl);
            if (!trustedPaymentUrl) {
              this.status.set('error');
              this.toast.error('Invalid payment checkout URL returned. Please try again.');
              return;
            }

            this.currentApplicationId.set(applicationId);
            this.currentPaymentReference.set(payment.reference);
            this.paymentIframeUrl.set(trustedPaymentUrl);
            this.focusBeforeModal = document.activeElement as HTMLElement | null;
            this.paymentModalOpen.set(true);
            this.lockPageScroll();
            this.status.set('idle');
            this.schedule(() => this.host.nativeElement.querySelector<HTMLElement>('.payment-dialog')?.focus(), 0);
            this.analytics.trackLead('Tech School', payload.track, amount);
            this.toast.info('Complete payment in the modal to secure your spot.');
          },
          error: () => {
            this.status.set('error');
            this.toast.error('Unable to initialize payment right now. Please try again.');
          },
        });
    }
  }

  private amountForPlan(plan: PaymentPlan, pricing?: PricingDetails, hasReferral = false): number {
    const regularAmount = this.defaultAmountForPlan(plan);
    if (!pricing) {
      return hasReferral ? this.applyReferralFallbackDiscount(regularAmount) : regularAmount;
    }

    const referralAmount = this.pickAmountForPlan(plan, pricing.onceAmount, pricing.twiceAmount, pricing.thriceAmount);
    const regularPricingAmount = this.pickAmountForPlan(plan, pricing.mainOnceAmount, pricing.mainTwiceAmount, pricing.mainThriceAmount);

    if (hasReferral) {
      if (referralAmount > 0) return referralAmount;
      if (regularPricingAmount > 0) return regularPricingAmount;
      return this.applyReferralFallbackDiscount(regularAmount);
    }

    if (regularPricingAmount > 0) return regularPricingAmount;
    if (referralAmount > 0) return referralAmount;
    return regularAmount;
  }

  private defaultAmountForPlan(plan: PaymentPlan): number {
    if (plan === 'full') return 300000;
    if (plan === 'instalment') return 150000;
    return 50000;
  }

  private pickAmountForPlan(plan: PaymentPlan, full: number, instalment: number, secureSlot: number): number {
    if (plan === 'full') return full;
    if (plan === 'instalment') return instalment;
    return secureSlot;
  }

  private applyReferralFallbackDiscount(amount: number): number {
    return Math.round(amount * 0.9);
  }

  private persistDraft(): void {
    if (typeof window === 'undefined') {
      return;
    }

    const payload = {
      values: this.form.getRawValue(),
      savedAt: new Date().toISOString(),
    };

    try {
      window.localStorage.setItem(APPLICATION_DRAFT_KEY, JSON.stringify(payload));
      this.lastSavedAt.set(this.formatSavedTime(payload.savedAt));
    } catch {
      // Ignore localStorage failures (private mode/quota) without blocking submission.
    }
  }

  private restoreDraft(): void {
    if (typeof window === 'undefined') {
      return;
    }

    const rawDraft = window.localStorage.getItem(APPLICATION_DRAFT_KEY);
    if (!rawDraft) {
      return;
    }

    try {
      const parsed = JSON.parse(rawDraft) as {
        values?: Record<string, unknown>;
        savedAt?: string;
      };

      if (parsed.values) {
        const values = { ...parsed.values } as Partial<typeof this.form.value>;
        values.track = normalizeTrackName(values.track as string | undefined) ?? '';
        this.form.patchValue(values, { emitEvent: false });
      }

      if (parsed.savedAt) {
        this.lastSavedAt.set(this.formatSavedTime(parsed.savedAt));
      }
    } catch {
      window.localStorage.removeItem(APPLICATION_DRAFT_KEY);
    }
  }

  private applyRoutePresets(): void {
    const presetTrack = this.route.snapshot.queryParamMap.get('track');
    const presetPlan = this.route.snapshot.queryParamMap.get('plan');
    const presetReferralId = this.route.snapshot.queryParamMap.get('ref')?.trim();
    let updated = false;

    const knownTrack = normalizeTrackName(presetTrack);
    if (knownTrack) {
      this.form.controls.track.setValue(knownTrack, { emitEvent: false });
      updated = true;
    }

    if (presetPlan && this.isKnownPlan(presetPlan)) {
      this.form.controls.plan.setValue(presetPlan, { emitEvent: false });
      updated = true;
    }

    if (presetReferralId) {
      this.form.controls.referralId.setValue(presetReferralId, { emitEvent: false });
      this.referralValidationStatus.set('idle');
      updated = true;
    }

    if (updated) {
      this.persistDraft();
    }

    if (presetReferralId) {
      queueMicrotask(() => this.validateReferralId(false));
    }
  }

  private isKnownPlan(plan: string): plan is PaymentPlan {
    return plan === 'full' || plan === 'instalment' || plan === 'secure_slot';
  }

  private clearDraft(): void {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.removeItem(APPLICATION_DRAFT_KEY);
    this.lastSavedAt.set(null);
  }

  private formatSavedTime(isoDate: string): string {
    const date = new Date(isoDate);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  private toTrustedPaystackUrl(rawUrl: string): SafeResourceUrl | null {
    try {
      const parsed = new URL(rawUrl);
      const hostname = parsed.hostname.toLowerCase();
      const isPaystackHost = hostname === 'paystack.com' || hostname.endsWith('.paystack.com');

      if (parsed.protocol !== 'https:' || !isPaystackHost) {
        return null;
      }

      return this.sanitizer.bypassSecurityTrustResourceUrl(parsed.toString());
    } catch {
      return null;
    }
  }

  private lockPageScroll(): void {
    document.body.style.overflow = 'hidden';
    document.body.classList.add('payment-modal-active');
  }

  private unlockPageScroll(): void {
    document.body.style.overflow = '';
    document.body.classList.remove('payment-modal-active');
  }
}
