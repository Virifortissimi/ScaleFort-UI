/** Canonical track names. These strings are sent to the API (FormSubmissionsController.MapCourseInterest). */
export const TRACK_NAMES = ['.NET Engineering', 'Frontend Engineering', 'Coding with AI'] as const;
export type TrackName = (typeof TRACK_NAMES)[number];

/** Names used before the three-track line-up, mapped so old links and saved drafts still resolve. */
export const LEGACY_TRACK_NAMES: Readonly<Record<string, TrackName>> = {
  'Backend Development (.NET)': '.NET Engineering',
  'Frontend Development': 'Frontend Engineering',
};

export function normalizeTrackName(value: string | null | undefined): TrackName | null {
  if (!value) {
    return null;
  }
  if ((TRACK_NAMES as readonly string[]).includes(value)) {
    return value as TrackName;
  }
  return LEGACY_TRACK_NAMES[value] ?? null;
}

export interface TrackModule {
  title: string;
  body: string;
}

export interface TechSchoolTrack {
  slug: 'dotnet' | 'frontend' | 'coding-with-ai';
  title: TrackName;
  /** Position in the line-up, shown as "Track 01". */
  number: string;
  /** Solid brand colour used for this track's cards and panels. */
  tone: 'amber' | 'green' | 'rose';
  /** Hero heading on the detail page. */
  headline: string;
  body: string;
  overview: string;
  tags: readonly string[];
  image: string;
  imageAlt: string;
  accentClass: string;
  detailLink: string;
  learn: readonly string[];
  modules: readonly TrackModule[];
  roles: readonly string[];
  prerequisites: readonly string[];
}

/** Programme length: 3 months of training followed by a 3-month internship. */
export const TECH_SCHOOL_DURATION = '6 months';
export const TECH_SCHOOL_TRAINING = '3 months';
export const TECH_SCHOOL_INTERNSHIP = '3 months';
/** Next cohort start (decided by the business, Dec 2026). */
export const TECH_SCHOOL_START_ISO = '2027-02-06T09:00:00+01:00';
export const TECH_SCHOOL_START_LABEL = '6 February 2027';
export const TECH_SCHOOL_PRICE_NGN = 300_000;

export const TECH_SCHOOL_TRACKS: ReadonlyArray<TechSchoolTrack> = [
  {
    slug: 'dotnet',
    title: '.NET Engineering',
    number: '01',
    tone: 'amber',
    headline: 'Enterprise backend engineering with .NET',
    body: 'Build robust, scalable APIs and enterprise systems using C#, ASP.NET Core and SQL.',
    overview:
      "Become an expert in enterprise-grade application development using Microsoft's .NET ecosystem. Learn to build secure, high-performance backend systems with C# and cloud technologies.",
    tags: ['C#', 'ASP.NET Core', 'REST APIs', 'SQL Server'],
    image: 'assets/images/courses/track-dotnet.svg',
    imageAlt: 'Backend .NET illustration with service modules and architecture panels',
    accentClass: 'text-accent-it',
    detailLink: '/courses/dotnet',
    learn: ['C# and .NET fundamentals', 'ASP.NET Core Web APIs', 'Entity Framework Core', 'Cloud deployment on Azure'],
    modules: [
      { title: 'C# Mastery', body: 'Advanced language features, LINQ, and asynchronous programming.' },
      { title: 'ASP.NET Core', body: 'Build RESTful APIs with middleware and dependency injection.' },
      { title: 'Entity Framework', body: 'ORM patterns, migrations, and SQL Server integration.' },
      { title: 'Security', body: 'JWT, OAuth2, and ASP.NET Identity.' },
      { title: 'Cloud Integration', body: 'Azure services deployment and serverless architecture.' },
      { title: 'Microservices', body: 'Building distributed systems with Docker and Kubernetes.' },
    ],
    roles: ['Backend Developer', '.NET Developer', 'API Engineer', 'Software Engineer'],
    prerequisites: ['A laptop (8GB RAM recommended)', 'Comfortable using a computer and the web', 'No prior coding required'],
  },
  {
    slug: 'frontend',
    title: 'Frontend Engineering',
    number: '02',
    tone: 'green',
    headline: 'Modern frontend engineering',
    body: 'Build fast, interactive websites. Learn HTML, CSS, JavaScript, TypeScript and React.',
    overview:
      'Become a proficient frontend developer mastering modern JavaScript, React, and current tooling. Learn to build responsive, accessible, and high-performance web applications.',
    tags: ['HTML', 'CSS', 'JavaScript', 'React'],
    image: 'assets/images/courses/track-frontend.svg',
    imageAlt: 'Frontend development illustration with browser layout and interface blocks',
    accentClass: 'text-accent-school',
    detailLink: '/courses/frontend',
    learn: ['Modern JavaScript (ES6+) and TypeScript', 'React and Next.js', 'State management', 'Responsive, accessible design'],
    modules: [
      { title: 'HTML5 & CSS3', body: 'Semantic markup, Flexbox, Grid, and responsive design principles.' },
      { title: 'Modern JavaScript', body: 'ES6+ features, async programming, and functional patterns.' },
      { title: 'React', body: 'Components, hooks, context, and routing.' },
      { title: 'State Management', body: 'Redux Toolkit, Context API, and Zustand.' },
      { title: 'Testing', body: 'Jest, React Testing Library, and Playwright.' },
      { title: 'Performance', body: 'Lazy loading, code splitting, and bundle analysis.' },
    ],
    roles: ['Frontend Developer', 'React Developer', 'UI Engineer', 'Web Developer'],
    prerequisites: ['A laptop (8GB RAM recommended)', 'Comfortable using a computer and the web', 'No prior coding required'],
  },
  {
    slug: 'coding-with-ai',
    title: 'Coding with AI',
    number: '03',
    tone: 'rose',
    headline: 'Coding with AI',
    body: 'Design, build, test and ship real software with AI coding assistants and LLM APIs.',
    overview:
      'Learn to work the way modern engineering teams now work: pairing with AI assistants to plan, write, review and test code, and building your own AI-powered features with LLM APIs. You will ship real projects, and learn when to trust the AI and when not to.',
    tags: ['AI Assistants', 'Prompting', 'LLM APIs', 'Testing'],
    image: 'assets/images/courses/track-ai.svg',
    imageAlt: 'Coding with AI illustration with a code editor and an AI assistant panel',
    accentClass: 'text-accent-corporate',
    detailLink: '/courses/coding-with-ai',
    learn: [
      'Programming fundamentals with Python and JavaScript',
      'Pair-programming with AI coding assistants',
      'Prompt and context engineering',
      'Building features on LLM APIs',
    ],
    modules: [
      { title: 'Foundations', body: 'Programming basics, Git, the terminal and reading code you did not write.' },
      { title: 'AI Pair Programming', body: 'Planning, generating and refactoring code with tools such as Claude and GitHub Copilot.' },
      { title: 'Prompt & Context Engineering', body: 'Writing clear specs, giving the model the right context, and iterating on results.' },
      { title: 'Building with LLM APIs', body: 'Calling LLM APIs, tool use, retrieval, and handling cost, latency and failures.' },
      { title: 'Testing & Review', body: 'Verifying AI-written code with tests, code review, security checks and debugging.' },
      { title: 'Capstone', body: 'Plan, build and deploy a real AI-powered product with a team.' },
    ],
    roles: ['AI-Augmented Software Developer', 'AI Application Developer', 'Automation Engineer', 'Technical Product Builder'],
    prerequisites: ['A laptop (8GB RAM recommended)', 'Comfortable using a computer and the web', 'No prior coding required'],
  },
];

export function findTrackBySlug(slug: string | null | undefined): TechSchoolTrack | undefined {
  return TECH_SCHOOL_TRACKS.find((track) => track.slug === slug);
}
