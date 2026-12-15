import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { apiErrorMessage } from '../../shared/utils/api-error';
import { BLOG_POSTS } from '../../shared/data/blog-posts.data';
import { BlogPost } from '../../shared/models/blog-post.model';

/** Topic chips are built from each post's first tag. */
const TOPIC_LABELS: Record<string, string> = {
  career: 'Careers',
  design: 'Design',
  security: 'Security',
  cloud: 'Cloud',
  data: 'Data',
};

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [RouterLink, DatePipe, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="bl-head">
      <div class="container-base">
        <p class="bl-eyebrow"><span class="bl-dot" aria-hidden="true"></span>Scalefort Insights</p>
        <h1 class="bl-title">Career guides and <span>delivery playbooks.</span></h1>
        <p class="bl-lead">Practical reading for learners, founders and teams building digital products across Africa.</p>

        <div class="bl-topics" role="group" aria-label="Filter articles by topic">
          <button type="button" [class.is-active]="topic() === ''" [attr.aria-pressed]="topic() === ''" (click)="topic.set('')">All articles</button>
          @for (t of topics; track t.key) {
            <button type="button" [class.is-active]="topic() === t.key" [attr.aria-pressed]="topic() === t.key" (click)="topic.set(t.key)">{{ t.label }}</button>
          }
        </div>
      </div>
    </section>

    <section class="bl-body">
      <div class="container-base">
        @if (featuredPost(); as featured) {
          <a [routerLink]="['/blog', featured.slug]" class="bl-feature no-underline">
            <div class="bl-feature__media">
              <picture>
                <source type="image/avif" [attr.srcset]="coverSrcset(featured, 'avif')" sizes="(max-width: 1024px) 100vw, 55vw" />
                <source type="image/webp" [attr.srcset]="coverSrcset(featured, 'webp')" sizes="(max-width: 1024px) 100vw, 55vw" />
                <img [src]="coverImage(featured, 1280, 'webp')" [alt]="featured.title" decoding="async" />
              </picture>
            </div>
            <div class="bl-feature__text">
              <p class="bl-kicker">Featured · {{ topicLabel(featured) }}</p>
              <h2 class="bl-feature__title">{{ featured.title }}</h2>
              <p class="bl-feature__excerpt">{{ featured.excerpt }}</p>
              <p class="bl-meta">{{ featured.publishedAt | date: 'd MMM y' }} · {{ featured.readingTimeMinutes }} min read</p>
              <span class="btn-primary bl-feature__cta">Read article <span aria-hidden="true">→</span></span>
            </div>
          </a>
        }

        <div class="bl-grid">
          @for (post of gridPosts(); track post.slug) {
            <a [routerLink]="['/blog', post.slug]" class="bl-card no-underline">
              <div class="bl-card__media">
                <picture>
                  <source type="image/avif" [attr.srcset]="coverSrcset(post, 'avif')" sizes="(max-width: 768px) 100vw, 33vw" />
                  <source type="image/webp" [attr.srcset]="coverSrcset(post, 'webp')" sizes="(max-width: 768px) 100vw, 33vw" />
                  <img [src]="coverImage(post, 1280, 'webp')" [alt]="post.title" loading="lazy" decoding="async" />
                </picture>
              </div>
              <p class="bl-kicker">{{ topicLabel(post) }}</p>
              <h3 class="bl-card__title">{{ post.title }}</h3>
              <p class="bl-card__excerpt">{{ post.excerpt }}</p>
              <p class="bl-meta bl-card__meta">{{ post.publishedAt | date: 'd MMM y' }} · {{ post.readingTimeMinutes }} min read</p>
            </a>
          } @empty {
            @if (!featuredPost()) {
              <p class="text-ink-soft">No articles in this topic yet.</p>
            }
          }
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container-base">
        <div class="bl-news">
          <div>
            <p class="bl-news__eyebrow">Newsletter</p>
            <h2 class="bl-news__title">New articles, cohort dates and resources, in your inbox.</h2>
            <p class="bl-news__lead">Practical reading to help you choose the right track and make better career decisions. No spam.</p>
          </div>
          @if (subscribed()) {
            <p class="bl-news__ok" role="status">Thanks for subscribing. Look out for our next update.</p>
          } @else {
            <form [formGroup]="newsletterForm" (ngSubmit)="subscribe()" class="bl-news__form" novalidate>
              <label for="blog-newsletter-email" class="sr-only">Newsletter email</label>
              <input
                id="blog-newsletter-email"
                type="email"
                autocomplete="email"
                formControlName="email"
                placeholder="you@example.com"
                [attr.aria-invalid]="emailInvalid()"
              />
              <button type="submit" class="btn-primary" [disabled]="submitting()">
                {{ submitting() ? 'Subscribing...' : 'Subscribe Now' }}
              </button>
              @if (emailInvalid()) {
                <p class="bl-news__err" role="alert">Please enter a valid email address.</p>
              }
            </form>
          }
        </div>
      </div>
    </section>
  `,
  styles: [`
    :host { display: block; }
    .bl-head { padding-block: 120px 40px; }
    .bl-eyebrow {
      display: inline-flex; align-items: center; gap: 0.55rem; margin: 0 0 1.3rem; padding: 0.42rem 0.9rem;
      border: 1px solid var(--border-default); border-radius: 999px; font-size: 0.85rem; font-weight: 600; color: var(--ink-secondary);
    }
    .bl-dot { width: 0.5rem; height: 0.5rem; border-radius: 999px; background: var(--green-500); }
    .bl-title {
      max-width: 52rem; margin: 0; font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-weight: 800;
      font-size: clamp(2.5rem, 5.2vw, 4.25rem); line-height: 0.98; letter-spacing: -0.045em; color: var(--ink-primary);
    }
    .bl-title span { color: var(--green-600); }
    :host-context(.dark) .bl-title span { color: #5ee49a; }
    .bl-lead { max-width: 38rem; margin: 1.25rem 0 0; font-size: 1.15rem; line-height: 1.6; color: var(--ink-secondary); }
    .bl-topics { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 2rem; }
    .bl-topics button {
      padding: 0.5rem 1rem; border-radius: 999px; border: 1px solid var(--border-subtle); background: var(--surface-base);
      font-size: 0.9rem; font-weight: 600; color: var(--ink-primary); transition: border-color 150ms ease, background-color 150ms ease;
    }
    .bl-topics button:hover { border-color: var(--border-default); }
    .bl-topics button.is-active { background: var(--ink-primary); border-color: var(--ink-primary); color: var(--surface-base); }

    .bl-body { padding-block: 16px 72px; }
    .bl-feature {
      display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: clamp(1.5rem, 4vw, 3.5rem); align-items: center;
      padding: 0.75rem; border: 1px solid var(--border-subtle); border-radius: 1.75rem; background: var(--surface-base); color: inherit;
      transition: border-color 200ms ease;
    }
    .bl-feature:hover { border-color: var(--border-default); }
    .bl-feature__media { position: relative; aspect-ratio: 16 / 10; overflow: hidden; border-radius: 1.25rem; background: var(--surface-subtle); }
    .bl-feature__media img, .bl-card__media img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform 500ms ease; }
    .bl-feature:hover img, .bl-card:hover img { transform: scale(1.03); }
    .bl-feature__text { padding: 1rem 1.25rem 1rem 0; }
    .bl-kicker { margin: 0; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--green-600); }
    :host-context(.dark) .bl-kicker { color: #5ee49a; }
    .bl-feature__title {
      margin: 0.75rem 0 0; font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-weight: 800;
      font-size: clamp(1.75rem, 3vw, 2.6rem); line-height: 1.05; letter-spacing: -0.03em; color: var(--ink-primary);
    }
    .bl-feature__excerpt { margin: 1rem 0 0; font-size: 1.05rem; line-height: 1.6; color: var(--ink-secondary); }
    .bl-meta { margin: 1rem 0 0; font-size: 0.85rem; color: var(--ink-tertiary); }
    .bl-feature__cta { margin-top: 1.5rem; display: inline-flex; gap: 0.5rem; }

    .bl-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.25rem; margin-top: 1.25rem; }
    .bl-card {
      display: flex; flex-direction: column; padding: 0.75rem 0.75rem 1.25rem; border: 1px solid var(--border-subtle);
      border-radius: 1.5rem; background: var(--surface-base); color: inherit; transition: border-color 200ms ease;
    }
    .bl-card:hover { border-color: var(--border-default); }
    .bl-card__media { position: relative; aspect-ratio: 16 / 10; overflow: hidden; border-radius: 1rem; margin-bottom: 1.1rem; background: var(--surface-subtle); }
    .bl-card .bl-kicker, .bl-card__title, .bl-card__excerpt, .bl-card__meta { padding-inline: 0.5rem; }
    .bl-card__title {
      margin: 0.5rem 0 0; font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-size: 1.3rem; font-weight: 700;
      line-height: 1.2; letter-spacing: -0.02em; color: var(--ink-primary);
    }
    .bl-card__excerpt { margin: 0.6rem 0 0; font-size: 0.95rem; line-height: 1.55; color: var(--ink-secondary); display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
    .bl-card__meta { margin-top: auto; padding-top: 1rem; }
    .bl-feature:focus-visible, .bl-card:focus-visible { outline: 2px solid var(--green-500); outline-offset: 3px; }

    .bl-news {
      display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 2rem; align-items: center;
      padding: clamp(1.75rem, 4vw, 3rem); border-radius: 1.75rem; background: #0a0a0a; color: #ffffff;
    }
    .bl-news__eyebrow { margin: 0; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #5ee49a; }
    .bl-news__title { margin: 0.75rem 0 0; font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-size: clamp(1.5rem, 2.6vw, 2.1rem); font-weight: 800; line-height: 1.1; letter-spacing: -0.03em; color: #ffffff; }
    .bl-news__lead { margin: 0.75rem 0 0; color: rgba(255, 255, 255, 0.72); line-height: 1.6; }
    .bl-news__form { display: flex; flex-wrap: wrap; gap: 0.75rem; }
    .bl-news__form input {
      flex: 1 1 14rem; min-width: 0; padding: 0.85rem 1.2rem; border-radius: 999px; border: 1px solid rgba(255, 255, 255, 0.2);
      background: rgba(255, 255, 255, 0.06); color: #ffffff; font-size: 1rem;
    }
    .bl-news__form input::placeholder { color: rgba(255, 255, 255, 0.5); }
    .bl-news__form input:focus-visible { outline: 2px solid var(--green-500); outline-offset: 1px; }
    .bl-news__err { flex-basis: 100%; margin: 0; font-size: 0.85rem; color: #fca5a5; }
    .bl-news__ok { margin: 0; font-weight: 600; color: #5ee49a; }

    @media (max-width: 1024px) {
      .bl-feature, .bl-news { grid-template-columns: 1fr; }
      .bl-feature__text { padding: 0.5rem 0.75rem 1rem; }
      .bl-grid { grid-template-columns: 1fr 1fr; }
    }
    @media (max-width: 640px) {
      .bl-head { padding-block: 104px 32px; }
      .bl-grid { grid-template-columns: 1fr; }
    }
    @media (prefers-reduced-motion: reduce) {
      .bl-feature:hover img, .bl-card:hover img { transform: none; }
    }
  `],
})
export class BlogComponent {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly posts = signal<ReadonlyArray<BlogPost>>(BLOG_POSTS);
  readonly topic = signal('');
  readonly topics = Array.from(new Set(BLOG_POSTS.map((p) => p.tags[0]).filter(Boolean))).map((key) => ({
    key,
    label: TOPIC_LABELS[key] ?? key.charAt(0).toUpperCase() + key.slice(1),
  }));

  private readonly visiblePosts = computed(() =>
    this.topic() ? this.posts().filter((p) => p.tags[0] === this.topic()) : this.posts()
  );
  /** The newest post leads the page only when no topic filter is applied. */
  readonly featuredPost = computed(() => (this.topic() ? null : this.posts()[0] ?? null));
  readonly gridPosts = computed(() => (this.topic() ? this.visiblePosts() : this.posts().slice(1)));

  readonly submitting = signal(false);
  readonly subscribed = signal(false);
  readonly newsletterForm = this.fb.nonNullable.group({
    email: this.fb.nonNullable.control('', { validators: [Validators.required, Validators.email] }),
  });
  readonly fallbackCoverBase = 'assets/images/blog/blog-fallback';

  topicLabel(post: BlogPost): string {
    const key = post.tags[0] ?? '';
    return TOPIC_LABELS[key] ?? key;
  }

  emailInvalid(): boolean {
    const control = this.newsletterForm.controls.email;
    return control.invalid && control.touched;
  }

  subscribe(): void {
    if (this.submitting()) {
      return;
    }
    if (this.newsletterForm.invalid) {
      this.newsletterForm.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.api.submitNewsletter({ email: this.newsletterForm.controls.email.value.trim() }).subscribe({
      next: (response) => {
        this.submitting.set(false);
        if (response?.success === false) {
          this.toast.error(response.message?.trim() || 'Unable to subscribe right now.');
          return;
        }
        this.subscribed.set(true);
        this.newsletterForm.reset({ email: '' });
        this.toast.success('Subscribed successfully.');
      },
      error: (error: unknown) => {
        this.submitting.set(false);
        this.toast.error(apiErrorMessage(error, 'Unable to subscribe right now.'));
      },
    });
  }

  coverSrcset(post: BlogPost, extension: 'avif' | 'webp'): string | null {
    const base = post.coverImage || this.fallbackCoverBase;
    if (this.hasExplicitExtension(base)) {
      return null;
    }
    if (base.startsWith('http')) {
      return base;
    }
    return `${base}-640.${extension} 640w, ${base}-1280.${extension} 1280w`;
  }

  coverImage(post: BlogPost, width: 640 | 1280, extension: 'avif' | 'webp'): string {
    const base = post.coverImage || this.fallbackCoverBase;
    if (base.startsWith('http') || this.hasExplicitExtension(base)) {
      return base;
    }
    return `${base}-${width}.${extension}`;
  }

  private hasExplicitExtension(path: string): boolean {
    return /\.[a-z0-9]+$/i.test(path);
  }
}
