import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BLOG_POSTS } from '../../../shared/data/blog-posts.data';
import { AnimateOnScrollDirective } from '../../../shared/directives/animate-on-scroll.directive';
import { BlogPost } from '../../../shared/models/blog-post.model';
import { SectionHeadComponent } from '../../../shared/sections';

@Component({
  selector: 'app-home-blog',
  standalone: true,
  imports: [RouterLink, DatePipe, AnimateOnScrollDirective, SectionHeadComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section relative z-[1]">
      <div class="container-base">
        <app-section-head
          eyebrow="Insights and updates"
          title="Practical reads for growth in tech"
          lead="Career strategy, market insight, and execution guidance from the Scalefort team."
          actionLabel="All articles"
          actionLink="/blog"
        />

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          @for (post of posts; track post.slug; let i = $index) {
            <article
              appAnimateOnScroll
              [animateDelay]="120 + (i * 70)"
              class="card-base p-6 group flex flex-col h-full"
            >
              <div class="relative h-48 w-full rounded-xl overflow-hidden mb-6">
                <picture>
                  <source type="image/avif" [attr.srcset]="coverSrcset(post, 'avif')" sizes="(max-width: 1280px) 100vw, 33vw" />
                  <source type="image/webp" [attr.srcset]="coverSrcset(post, 'webp')" sizes="(max-width: 1280px) 100vw, 33vw" />
                  <img
                    [src]="coverImage(post, 1280, 'webp')"
                    [alt]="post.title"
                    class="w-full h-full object-cover grayscale-[0.2] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
              </div>
              <p class="text-xs font-medium text-ink-muted mb-3">
                {{ post.publishedAt | date: 'mediumDate' }} • {{ post.readingTimeMinutes }} min read
              </p>
              <h3 class="type-h3 text-ink mb-3 line-clamp-2">
                <a [routerLink]="['/blog', post.slug]" class="no-underline hover:underline underline-offset-4">{{ post.title }}</a>
              </h3>
              <p class="text-sm text-ink-soft leading-relaxed m-0 line-clamp-3">
                {{ post.excerpt }}
              </p>
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class HomeBlogComponent {
  readonly posts = BLOG_POSTS.slice(0, 3);
  readonly fallbackCoverBase = 'assets/images/blog/blog-fallback';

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
