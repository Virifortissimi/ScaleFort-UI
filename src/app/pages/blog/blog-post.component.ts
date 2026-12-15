import { ChangeDetectionStrategy, ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BLOG_POSTS } from '../../shared/data/blog-posts.data';
import { BlogPost } from '../../shared/models/blog-post.model';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-blog-post',
  standalone: true,
  imports: [RouterLink, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (post) {
      <article class="bp">
        <header class="bp-head">
          <a routerLink="/blog" class="bp-back no-underline"><span aria-hidden="true">←</span> All articles</a>
          <p class="bp-kicker">{{ post.tags.slice(0, 3).join(' · ') }}</p>
          <h1 class="bp-title">{{ post.title }}</h1>
          <p class="bp-excerpt">{{ post.excerpt }}</p>
          <p class="bp-meta">
            <span class="bp-avatar" aria-hidden="true">SF</span>
            <span><strong>{{ post.author }}</strong><br />{{ post.publishedAt | date: 'd MMMM y' }} · {{ post.readingTimeMinutes }} min read</span>
          </p>
        </header>

        <div class="bp-cover">
          <picture>
            <source type="image/avif" [attr.srcset]="coverSrcset(post, 'avif')" sizes="(max-width: 1100px) 100vw, 1000px" />
            <source type="image/webp" [attr.srcset]="coverSrcset(post, 'webp')" sizes="(max-width: 1100px) 100vw, 1000px" />
            <img [src]="coverImage(post, 1280, 'webp')" [alt]="post.title" decoding="async" fetchpriority="high" />
          </picture>
        </div>

        <div class="bp-body" [innerHTML]="post.content"></div>

        <footer class="bp-foot">
          <div class="bp-share">
            <p class="bp-share__label">Share this article</p>
            <div class="bp-share__links">
              <a [href]="xShareUrl(post)" target="_blank" rel="noopener noreferrer" class="no-underline">X</a>
              <a [href]="linkedinShareUrl(post)" target="_blank" rel="noopener noreferrer" class="no-underline">LinkedIn</a>
              <a [href]="whatsappShareUrl(post)" target="_blank" rel="noopener noreferrer" class="no-underline">WhatsApp</a>
            </div>
          </div>
          <div class="bp-next">
            <p class="bp-next__label">Next cohort starts 6 February 2027</p>
            <h2 class="bp-next__title">Put this into practice with structured support.</h2>
            <p class="bp-next__body">3 months of live training, then a 3-month internship, in .NET, Frontend or Coding with AI.</p>
            <div class="bp-next__actions">
              <a routerLink="/tech-school" class="btn-primary no-underline">Explore tracks</a>
              <a routerLink="/contact" class="bp-next__link no-underline">Talk to our team →</a>
            </div>
          </div>
        </footer>
      </article>

      @if (morePosts.length) {
        <section class="bp-more">
          <div class="container-base">
            <h2 class="bp-more__title">Keep reading</h2>
            <div class="bp-more__grid">
              @for (item of morePosts; track item.slug) {
                <a [routerLink]="['/blog', item.slug]" class="bp-more__card no-underline">
                  <p class="bp-kicker">{{ item.tags[0] }}</p>
                  <h3>{{ item.title }}</h3>
                  <p class="bp-more__meta">{{ item.readingTimeMinutes }} min read</p>
                </a>
              }
            </div>
          </div>
        </section>
      }
    } @else {
      <section class="section">
        <div class="container-base max-w-3xl text-center pt-24">
          <p class="overline mb-4">Error 404</p>
          <h1 class="type-h1 text-ink mb-8">Article not found</h1>
          <a routerLink="/blog" class="btn-primary no-underline">Back to all articles</a>
        </div>
      </section>
    }
  `,
  styles: [`
    :host { display: block; }
    .bp { width: min(100% - 3rem, 46rem); margin-inline: auto; padding-block: 120px 40px; }
    .bp-back { display: inline-flex; gap: 0.4rem; font-size: 0.9rem; font-weight: 600; color: var(--ink-secondary); }
    .bp-back:hover { color: var(--ink-primary); }
    .bp-kicker { margin: 1.75rem 0 0; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--green-600); }
    :host-context(.dark) .bp-kicker { color: #5ee49a; }
    .bp-title {
      margin: 0.75rem 0 0; font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-weight: 800;
      font-size: clamp(2.2rem, 4.6vw, 3.4rem); line-height: 1.02; letter-spacing: -0.04em; color: var(--ink-primary);
    }
    .bp-excerpt { margin: 1.1rem 0 0; font-size: 1.2rem; line-height: 1.55; color: var(--ink-secondary); }
    .bp-meta { display: flex; align-items: center; gap: 0.75rem; margin: 1.5rem 0 0; font-size: 0.88rem; line-height: 1.4; color: var(--ink-tertiary); }
    .bp-meta strong { color: var(--ink-primary); font-weight: 600; }
    .bp-avatar { display: grid; place-items: center; width: 2.5rem; height: 2.5rem; border-radius: 999px; background: var(--green-500); color: #0a0a0a; font-size: 0.75rem; font-weight: 800; }

    .bp-cover { position: relative; width: min(100vw - 3rem, 64rem); margin: 2.5rem 0 0 50%; transform: translateX(-50%); aspect-ratio: 16 / 8.5; overflow: hidden; border-radius: 1.5rem; background: var(--surface-subtle); }
    .bp-cover img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }

    .bp-body { margin-top: 2.75rem; font-size: 1.125rem; line-height: 1.75; color: var(--ink-secondary); }
    .bp-body ::ng-deep p { margin: 0 0 1.25rem; font-size: inherit; line-height: inherit; color: inherit; }
    .bp-body ::ng-deep .type-body-l { font-size: 1.25rem; line-height: 1.65; color: var(--ink-primary); }
    .bp-body ::ng-deep h2 {
      margin: 3rem 0 1rem; font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-size: 1.85rem; font-weight: 800;
      line-height: 1.15; letter-spacing: -0.03em; color: var(--ink-primary);
    }
    .bp-body ::ng-deep h3 { margin: 2.25rem 0 0.75rem; font-size: 1.3rem; font-weight: 700; line-height: 1.3; letter-spacing: -0.01em; color: var(--ink-primary); }
    .bp-body ::ng-deep strong { color: var(--ink-primary); font-weight: 700; }
    .bp-body ::ng-deep a { color: var(--green-600); text-decoration: underline; text-underline-offset: 3px; }
    .bp-body ::ng-deep ul, .bp-body ::ng-deep ol { margin: 0 0 1.25rem; padding-left: 1.4rem; }
    .bp-body ::ng-deep li { margin: 0.4rem 0; }
    .bp-body ::ng-deep code { padding: 0.1rem 0.4rem; border-radius: 0.35rem; background: var(--surface-subtle); font-size: 0.92em; color: var(--ink-primary); }
    .bp-body ::ng-deep blockquote, .bp-body ::ng-deep aside, .bp-body ::ng-deep .callout, .bp-body ::ng-deep div[class*='border-l'] {
      margin: 2rem 0; padding: 1.25rem 1.5rem; border: 0; border-left: 4px solid var(--green-500); border-radius: 0 1rem 1rem 0; background: var(--surface-subtle);
    }
    .bp-body ::ng-deep img { max-width: 100%; border-radius: 1rem; }

    .bp-foot { display: grid; gap: 1rem; margin-top: 3.5rem; padding-top: 2rem; border-top: 1px solid var(--border-subtle); }
    .bp-share { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem; }
    .bp-share__label { margin: 0; font-weight: 600; color: var(--ink-primary); }
    .bp-share__links { display: flex; gap: 0.5rem; }
    .bp-share__links a { padding: 0.5rem 1rem; border-radius: 999px; border: 1px solid var(--border-subtle); font-size: 0.88rem; font-weight: 600; color: var(--ink-primary); }
    .bp-share__links a:hover { border-color: var(--border-default); }
    .bp-next { padding: 1.75rem; border-radius: 1.5rem; background: #0a0a0a; color: #ffffff; }
    .bp-next__label { margin: 0; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #5ee49a; }
    .bp-next__title { margin: 0.6rem 0 0; font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-size: 1.6rem; font-weight: 800; line-height: 1.12; letter-spacing: -0.03em; color: #ffffff; }
    .bp-next__body { margin: 0.6rem 0 0; color: rgba(255, 255, 255, 0.72); }
    .bp-next__actions { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; margin-top: 1.25rem; }
    .bp-next__link { font-weight: 700; color: #ffffff; }

    .bp-more { padding-block: 40px 96px; }
    .bp-more__title { margin: 0 0 1.25rem; font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; font-size: 1.5rem; font-weight: 800; letter-spacing: -0.02em; color: var(--ink-primary); }
    .bp-more__grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; }
    .bp-more__card { display: flex; flex-direction: column; padding: 1.4rem; border: 1px solid var(--border-subtle); border-radius: 1.25rem; background: var(--surface-base); transition: border-color 150ms ease; }
    .bp-more__card:hover { border-color: var(--border-default); }
    .bp-more__card .bp-kicker { margin: 0; }
    .bp-more__card h3 { margin: 0.6rem 0 0; font-size: 1.15rem; font-weight: 700; line-height: 1.3; color: var(--ink-primary); }
    .bp-more__meta { margin: auto 0 0; padding-top: 1rem; font-size: 0.85rem; color: var(--ink-tertiary); }
    @media (max-width: 768px) {
      .bp { padding-block: 104px 32px; }
      .bp-body { font-size: 1.05rem; }
      .bp-more__grid { grid-template-columns: 1fr; }
    }
  `],
})
export class BlogPostComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);

  post?: BlogPost;
  morePosts: BlogPost[] = [];
  readonly fallbackCoverBase = 'assets/images/blog/blog-fallback';

  ngOnInit(): void {
    // Follow slug changes: "Keep reading" links reuse this component instance.
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.load(params.get('slug'));
      this.cdr.markForCheck();
    });
  }

  private load(slug: string | null): void {
    if (!slug) {
      return;
    }

    this.post = BLOG_POSTS.find((item) => item.slug === slug);
    this.morePosts = BLOG_POSTS.filter((item) => item.slug !== slug).slice(0, 3);

    if (this.post) {
      this.seo.apply(
        {
          title: `${this.post.title} | Scalefort Blog`,
          description: this.post.excerpt,
          canonical: `/blog/${this.post.slug}`,
        },
        `/blog/${this.post.slug}`
      );
    }
  }

  xShareUrl(post: BlogPost): string {
    const url = encodeURIComponent(`https://www.scalefort.org/blog/${post.slug}`);
    const text = encodeURIComponent(post.title);
    return `https://x.com/intent/tweet?url=${url}&text=${text}`;
  }

  linkedinShareUrl(post: BlogPost): string {
    const url = encodeURIComponent(`https://www.scalefort.org/blog/${post.slug}`);
    return `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
  }

  whatsappShareUrl(post: BlogPost): string {
    const shareText = encodeURIComponent(`${post.title} - https://www.scalefort.org/blog/${post.slug}`);
    return `https://wa.me/?text=${shareText}`;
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


