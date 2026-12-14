import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SchemaService } from '../../core/services/schema.service';
import {
  CtaBandComponent,
  SectionHeadComponent,
  StatBandComponent,
  TabComponent,
  TabsComponent,
  TimelineComponent,
} from '../../shared/sections';
import { CORPORATE_STATS } from '../../shared/data/site-stats.data';
import { ProcessStep } from '../../shared/data/process.data';

interface TrainingProgram {
  title: string;
  description: string;
  duration: string;
  size: string;
  image: string;
  imageAlt: string;
}

interface ProgramGroup {
  label: string;
  programs: ReadonlyArray<TrainingProgram>;
}

interface Differentiator {
  title: string;
  body: string;
}

@Component({
  selector: 'app-corporate-training',
  standalone: true,
  imports: [RouterLink, CtaBandComponent, SectionHeadComponent, StatBandComponent, TabComponent, TabsComponent, TimelineComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section">
      <div class="container-base grid grid-cols-1 gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p class="overline mb-4 !text-accent-corporate">Custom programmes for teams of 5 to 100+</p>
          <h1 class="type-display text-ink m-0">Future-proof your workforce</h1>
          <p class="type-body-l text-ink-soft mt-6 mb-8 max-w-2xl">
            Transform your organisation's capabilities with tailored training aligned directly with your business objectives and KPIs.
          </p>
          <div class="flex flex-col sm:flex-row gap-3">
            <a routerLink="/corporate-training/apply" class="btn-primary btn-lg no-underline">Schedule a consultation</a>
            <a [href]="brochurePath" download="Scalefort-Corporate-Training-Brochure.pdf" class="btn-secondary btn-lg no-underline">Download brochure</a>
          </div>
        </div>
        <div class="overflow-hidden rounded-[2rem] border border-line bg-surface-raised p-3">
          <img [src]="heroImage" alt="Custom corporate training dashboard and workshop planning illustration" class="w-full rounded-[1.4rem] object-cover" loading="eager" decoding="async" />
        </div>
      </div>
    </section>

    <app-stat-band [stats]="stats" eyebrow="Upskilling outcomes" title="Training designed for measurable business impact" />

    <section class="section">
      <div class="container-base">
        <app-section-head eyebrow="Training programmes" title="Programmes for every part of your organisation" />
        <app-tabs label="Programme audiences">
          @for (group of programGroups; track group.label) {
            <app-tab [label]="group.label">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                @for (program of group.programs; track program.title) {
                  <article class="grid gap-5 sm:grid-cols-[12rem_1fr] rounded-[1.25rem] border border-line bg-surface-raised p-5">
                    <img [src]="program.image" [alt]="program.imageAlt" class="w-full h-40 sm:h-full object-cover rounded-xl" loading="lazy" decoding="async" />
                    <div class="flex flex-col">
                      <h3 class="type-h3 text-ink m-0">{{ program.title }}</h3>
                      <p class="mt-2 mb-4 text-ink-soft">{{ program.description }}</p>
                      <dl class="mt-auto grid grid-cols-2 gap-3 border-t border-line pt-4 m-0 text-sm">
                        <div><dt class="text-ink-muted">Duration</dt><dd class="m-0 font-semibold text-ink">{{ program.duration }}</dd></div>
                        <div><dt class="text-ink-muted">Group size</dt><dd class="m-0 font-semibold text-ink">{{ program.size }}</dd></div>
                      </dl>
                    </div>
                  </article>
                }
              </div>
            </app-tab>
          }
        </app-tabs>
      </div>
    </section>

    <section class="section bg-surface-subtle">
      <div class="container-base">
        <app-section-head
          eyebrow="Our approach"
          title="Aligning learning outcomes with business goals"
          lead="Every engagement follows the same four steps, so training contributes directly to your KPIs."
        />
        <app-timeline [steps]="approach" />
      </div>
    </section>

    <section class="section">
      <div class="container-base">
        <app-section-head eyebrow="Why Scalefort" title="A delivery-oriented training partner" />
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          @for (point of differentiators; track point.title) {
            <div class="border-t-2 border-accent-corporate pt-4">
              <h3 class="text-lg font-semibold text-ink m-0 mb-2">{{ point.title }}</h3>
              <p class="m-0 text-ink-soft">{{ point.body }}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <app-cta-band
      eyebrow="Training scoped for your roadmap"
      title="Bring us your team goals."
      body="Start with a consultation, align on participants and outcomes, then choose a programme that fits your business."
      [primary]="{ label: 'Start a team enquiry', link: '/corporate-training/apply' }"
      bookCall="Talk to a training lead"
    />
  `,
})
export class CorporateTrainingComponent implements OnInit {
  private readonly schema = inject(SchemaService);
  readonly brochurePath = 'assets/pdf/Scalefort Corporate Training Professional Brochure Design.pdf';
  readonly heroImage = 'assets/images/corporate/hero-training-command-center.svg';
  readonly stats = CORPORATE_STATS;

  readonly programGroups: ReadonlyArray<ProgramGroup> = [
    {
      label: 'Engineering teams',
      programs: [
        {
          title: 'Technical Upskilling',
          description: 'Modern software development practices and cloud technologies for engineering teams.',
          duration: '3 Weekends',
          size: '5-50 Participants',
          image: 'assets/images/corporate/program-technical-upskilling.svg',
          imageAlt: 'Technical upskilling illustration with dashboards, progress charts, and workshop panels',
        },
        {
          title: 'Cloud Migration',
          description: 'Enterprise cloud strategy and migration training. Covers AWS, Azure, GCP, and best practices for cost-optimised cloud adoption.',
          duration: '6 Hours',
          size: '5-30 Participants',
          image: 'assets/images/corporate/program-cloud-migration.svg',
          imageAlt: 'Cloud migration illustration with server connections and cloud architecture view',
        },
      ],
    },
    {
      label: 'Leaders & ways of working',
      programs: [
        {
          title: 'Leadership in Tech',
          description: 'For tech leaders managing distributed teams and digital transformation initiatives across the organisation.',
          duration: '8 Hours',
          size: '5-20 Participants',
          image: 'assets/images/corporate/program-agentic-programming.svg',
          imageAlt: 'Leadership in tech illustration with planning boards and team coordination visuals',
        },
        {
          title: 'Agile Transformation',
          description: 'Implement agile practices across engineering and business teams. Covers Scrum, Kanban, and SAFe frameworks.',
          duration: '6 Hours',
          size: '10-100 Participants',
          image: 'assets/images/corporate/program-agile-transformation.svg',
          imageAlt: 'Agile transformation illustration with feedback loops and sprint planning visuals',
        },
      ],
    },
    {
      label: 'Whole organisation',
      programs: [
        {
          title: 'Data Literacy',
          description: 'Building data-driven decision-making across departments. No coding required and focused on interpretation and business impact.',
          duration: '6 Hours',
          size: '10-100 Participants',
          image: 'assets/images/corporate/program-data-literacy.svg',
          imageAlt: 'Data literacy illustration with trend lines and analytics boards',
        },
        {
          title: 'Cybersecurity Awareness',
          description: 'Enterprise security best practices and threat management for technical and non-technical staff.',
          duration: '8 Hours',
          size: '5-50 Participants',
          image: 'assets/images/corporate/program-cybersecurity-awareness.svg',
          imageAlt: 'Cybersecurity awareness illustration with shield, lock, and secure system panels',
        },
      ],
    },
  ];

  readonly approach: ReadonlyArray<ProcessStep> = [
    { title: 'Skills gap analysis', body: 'Baseline team capability and prioritise modules that address the highest business-impact gaps first.' },
    { title: 'Custom curriculum', body: 'Build focused training content around your stack, workflows, and delivery constraints.' },
    { title: 'Blended delivery', body: 'Mix workshops, e-learning, and hands-on projects for stronger retention and application.' },
    { title: 'Outcome tracking', body: 'Track competency improvements with assessments and business-aligned outcomes.' },
  ];

  readonly differentiators: ReadonlyArray<Differentiator> = [
    { title: 'Practitioner-led', body: 'Facilitators are active industry operators with current delivery experience.' },
    { title: 'Fully custom', body: 'Programmes are adapted to your sector, team size, and capability goals.' },
    { title: 'ROI focused', body: 'Learning plans map to measurable outcomes across engineering and operations.' },
    { title: 'Flexible delivery', body: 'On-site, virtual, and hybrid options to fit your internal cadence.' },
  ];

  ngOnInit(): void {
    this.schema.inject(
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: 'Scalefort Corporate Training',
        areaServed: 'Nigeria',
        provider: { '@type': 'Organization', name: 'Scalefort' },
      },
      'schema-corporate-training'
    );
  }
}
