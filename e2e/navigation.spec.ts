import { expect, test } from './fixtures';

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

test.describe('Public navigation', () => {
  test('home page renders the hero and primary calls to action', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toContainText("Africa's Complete");
    const hero = page.locator('app-home-hero');
    await expect(hero.getByRole('link', { name: 'Start Your Tech Career' })).toHaveAttribute('href', '/tech-school/apply');
    await expect(hero.getByRole('link', { name: 'Build My Product' })).toHaveAttribute('href', '/it-services/quote');
    await expect(hero.getByRole('link', { name: 'Train My Team' })).toHaveAttribute('href', '/corporate-training/apply');
  });

  const publicPages = [
    '/tech-school/courses',
    '/it-services',
    '/it-services/portfolio',
    '/corporate-training',
    '/blog',
    '/about',
    '/faq',
    '/contact',
    '/future-creators-tech-camp',
    '/privacy-policy',
    '/courses/dotnet',
    '/courses/frontend',
    '/courses/coding-with-ai',
    '/bulk-vouchers',
    '/resources/salary-guide',
  ];

  for (const path of publicPages) {
    test(`${path} renders without runtime errors`, async ({ page }) => {
      const runtimeErrors: string[] = [];
      page.on('pageerror', (error) => runtimeErrors.push(error.message));

      await page.goto(path);

      await expect(page).toHaveURL(new RegExp(`${escapeRegExp(path)}$`));
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
      expect(runtimeErrors).toEqual([]);
    });
  }

  test('header mega menu navigates to a section', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('button', { name: 'Services' }).click();
    const panel = page.locator('#mega-menu-services');
    await expect(panel).toBeVisible();

    await panel.getByRole('link', { name: /IT Services/ }).click();

    await expect(page).toHaveURL(/\/it-services$/);
    await expect(panel).toBeHidden();
  });

  test('legacy URLs redirect', async ({ page }) => {
    const redirects: Array<[string, RegExp]> = [
      ['/courses', /\/tech-school\/courses$/],
      ['/apply', /\/tech-school\/apply$/],
      ['/get-started', /\/tech-school\/apply$/],
      // Tracks retired in the three-track line-up.
      ['/courses/python', /\/tech-school\/courses$/],
      ['/courses/cloud-computing', /\/tech-school\/courses$/],
      ['/courses/data-analyst', /\/tech-school\/courses$/],
    ];
    for (const [from, to] of redirects) {
      await page.goto(from);
      await expect(page).toHaveURL(to);
    }
  });

  test('unknown URLs show a not-found page that is kept out of search', async ({ page }) => {
    await page.goto('/this-page-does-not-exist');

    await expect(page).toHaveURL(/\/this-page-does-not-exist$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await page.getByRole('link', { name: 'Back to home' }).click();
    await expect(page).toHaveURL(/127\.0\.0\.1:\d+\/$/);
  });

  for (const path of ['/events', '/alumni', '/mentorship', '/tech-school/preview/coding-with-ai']) {
    test(`${path} is public`, async ({ page }) => {
      await page.goto(path);

      await expect(page).toHaveURL(new RegExp(`${escapeRegExp(path)}$`));
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    });
  }

  for (const path of ['/affiliate', '/admin/payouts']) {
    test(`${path} requires sign-in`, async ({ page }) => {
      await page.goto(path);

      await expect(page).toHaveURL(/\/login\?returnUrl=/);
      expect(decodeURIComponent(new URL(page.url()).searchParams.get('returnUrl') ?? '')).toBe(path);
      await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
    });
  }

  test('footer links contact details and key pages', async ({ page }) => {
    await page.goto('/');
    const footer = page.locator('app-footer');

    await expect(footer.getByRole('link', { name: 'support@scalefort.org' })).toHaveAttribute('href', 'mailto:support@scalefort.org');
    await expect(footer.getByRole('link', { name: '+234-815-840-6306' })).toHaveAttribute('href', 'tel:+2348158406306');
    await expect(footer.getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '/blog');
  });
});
