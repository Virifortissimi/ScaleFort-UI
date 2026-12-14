import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AccordionComponent } from '../../shared/sections';
import { FaqService } from './services/faq.service';

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [AccordionComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section">
      <div class="container-base grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p class="overline mb-4">Help Center</p>
          <h1 class="type-display text-ink m-0">Let's answer your questions</h1>
          <p class="type-body-l text-ink-soft mt-6">
            Everything you need to know about Scalefort's programmes, admissions, and payments.
          </p>
        </div>
        <app-accordion [items]="faqs" />
      </div>
    </section>

    <section class="band-dark" aria-labelledby="faq-contact-title">
      <div class="container-base grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <div>
          <p class="overline mb-4">Still need help?</p>
          <h2 id="faq-contact-title" class="type-display text-ink m-0">Talk to a real person.</h2>
        </div>
        <div>
          <p class="type-body-l text-ink-soft mt-0 mb-8">Our support team is ready to help you choose the right path.</p>
          <div class="flex flex-col sm:flex-row gap-3">
            <a href="mailto:support@scalefort.org" class="btn-primary btn-lg no-underline">Email support</a>
            <a href="tel:+2348158406306" class="btn-secondary btn-lg no-underline">+234 815 840 6306</a>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class FaqComponent {
  readonly faqs = inject(FaqService).getFaqs();
}
