import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Shared layout for the sign-in, registration and account pages: the form on the left and,
 * on wide screens, a flat panel explaining what a Scalefort account (the affiliate programme) is for.
 */
@Component({
  selector: 'app-auth-shell',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="as">
      <div class="container-base as__layout">
        <div class="as__main">
          @if (title()) {
            <header class="as__head">
              @if (eyebrow()) { <p class="as__eyebrow"><span class="as__dot" aria-hidden="true"></span>{{ eyebrow() }}</p> }
              <h1 class="as__title">{{ title() }}</h1>
              @if (subtitle()) { <p class="as__sub">{{ subtitle() }}</p> }
            </header>
          }
          <ng-content />
        </div>

        <aside class="as__panel" aria-label="About Scalefort accounts">
          <p class="as__panel-eyebrow">Scalefort affiliate programme</p>
          <h2 class="as__panel-title">Help someone start a tech career, and earn when they do.</h2>
          <ul class="as__list">
            <li><strong>Earn NGN 30,000 per referral</strong><span>For every learner who enrols in the Tech School and pays using your referral code.</span></li>
            <li><strong>Track every referral</strong><span>See the learners who paid with your code, and what you have earned.</span></li>
            <li><strong>Get paid</strong><span>Request payouts of your earnings straight to your bank account.</span></li>
            <li><strong>Stay secure</strong><span>Email confirmation and optional two-step sign-in protect your account.</span></li>
          </ul>
          <a routerLink="/affiliate-policy" class="as__link no-underline">Read the affiliate policy →</a>
        </aside>
      </div>
    </section>
  `,
  styles: [`
    :host { display: block; }
    .as { padding-block: 112px 72px; }
    .as__layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 0.9fr); gap: clamp(2rem, 6vw, 5rem); align-items: start; }
    .as__main { width: 100%; max-width: 28rem; justify-self: center; }
    .as__head { margin-bottom: 1.75rem; }
    .as__eyebrow {
      display: inline-flex; align-items: center; gap: 0.5rem; margin: 0 0 1rem; padding: 0.38rem 0.85rem;
      border: 1px solid var(--border-default); border-radius: 999px; font-size: 0.82rem; font-weight: 600; color: var(--ink-secondary);
    }
    .as__dot { width: 0.5rem; height: 0.5rem; border-radius: 999px; background: var(--green-500); }
    .as__title { margin: 0; font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-weight: 800; font-size: clamp(2rem, 4vw, 2.75rem); line-height: 1.02; letter-spacing: -0.04em; color: var(--ink-primary); }
    .as__sub { margin: 0.75rem 0 0; font-size: 1.02rem; line-height: 1.55; color: var(--ink-secondary); }

    .as__panel { position: sticky; top: 96px; padding: clamp(1.75rem, 3vw, 2.5rem); border-radius: 1.75rem; background: #0a0a0a; color: #ffffff; }
    .as__panel-eyebrow { margin: 0; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #5ee49a; }
    .as__panel-title { margin: 0.75rem 0 0; font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-size: clamp(1.5rem, 2.4vw, 2rem); font-weight: 800; line-height: 1.1; letter-spacing: -0.03em; color: #ffffff; }
    .as__list { margin: 1.75rem 0 0; padding: 0; list-style: none; display: grid; gap: 0; }
    .as__list li { display: grid; gap: 0.2rem; padding: 0.95rem 0; border-top: 1px solid rgba(255, 255, 255, 0.12); }
    .as__list strong { font-weight: 700; color: #ffffff; }
    .as__list span { font-size: 0.92rem; line-height: 1.5; color: rgba(255, 255, 255, 0.7); }
    .as__link { display: inline-block; margin-top: 1.25rem; font-weight: 700; color: #ffffff; }
    .as__link:hover { text-decoration: underline; }

    /* Inputs and cards inside the projected forms follow the theme. */
    :host ::ng-deep .form-elevated { border-radius: 1.5rem; }

    @media (max-width: 1024px) {
      .as__layout { grid-template-columns: 1fr; }
      .as__main { justify-self: stretch; max-width: 32rem; }
      .as__panel { position: static; max-width: 32rem; }
    }
    @media (max-width: 640px) { .as { padding-block: 100px 56px; } }
  `],
})
export class AuthShellComponent {
  readonly eyebrow = input('');
  readonly title = input('');
  readonly subtitle = input('');
}
