import { expect, test } from './fixtures';

test.describe('Shared section components', () => {
  test('tabs switch panels by click and keyboard', async ({ page }) => {
    await page.goto('/');
    const tablist = page.getByRole('tablist', { name: 'Choose who Scalefort is for' });
    const panel = page.getByRole('tabpanel');

    const first = tablist.getByRole('tab', { name: 'For career starters' });
    await expect(first).toHaveAttribute('aria-selected', 'true');
    await expect(panel.getByRole('heading', { name: 'Tech School' })).toBeVisible();

    await first.focus();
    await page.keyboard.press('ArrowRight');
    const second = tablist.getByRole('tab', { name: 'For businesses' });
    await expect(second).toBeFocused();
    await expect(second).toHaveAttribute('aria-selected', 'true');
    await expect(panel.getByRole('heading', { name: 'IT Services' })).toBeVisible();

    await page.keyboard.press('End');
    await expect(tablist.getByRole('tab', { name: 'For enterprise teams' })).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowRight');
    await expect(first).toHaveAttribute('aria-selected', 'true');

    // Only the selected tab is in the tab order.
    await expect(tablist.locator('[role="tab"][tabindex="0"]')).toHaveCount(1);
  });

  test('Tech School lists exactly the three current tracks', async ({ page }) => {
    await page.goto('/tech-school/courses');

    const tracks = page.locator('#tracks article h3');
    await expect(tracks).toHaveText(['.NET Engineering', 'Frontend Engineering', 'Coding with AI']);

    await page.locator('#tracks article', { hasText: 'Coding with AI' }).getByRole('link', { name: /Curriculum/ }).click();
    await expect(page).toHaveURL(/\/courses\/coding-with-ai$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Coding with AI');
  });

  test('carousel pages with previous/next buttons', async ({ page }) => {
    await page.goto('/it-services');
    const carousel = page.getByRole('region', { name: 'Client projects' });
    const previous = carousel.getByRole('button', { name: 'Previous project' });
    const next = carousel.getByRole('button', { name: 'Next project' });

    await carousel.scrollIntoViewIfNeeded();
    await expect(previous).toBeDisabled();
    await expect(next).toBeEnabled();

    await next.click();
    await expect(previous).toBeEnabled();

    await previous.click();
    await expect(previous).toBeDisabled();
  });

  test('FAQ accordion toggles answers with unique ids', async ({ page }) => {
    await page.goto('/faq');
    const triggers = page.locator('.accordion__trigger');
    await expect(triggers).toHaveCount(10);

    const controls = await triggers.evaluateAll((buttons) => buttons.map((button) => button.getAttribute('aria-controls')));
    expect(new Set(controls).size).toBe(controls.length);

    const first = triggers.first();
    await expect(first).toHaveAttribute('aria-expanded', 'false');
    await first.click();
    await expect(first).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('region', { name: 'Do I need prior technical experience to join Scalefort?' })).toContainText(
      'No prior experience is required'
    );

    await first.click();
    await expect(first).toHaveAttribute('aria-expanded', 'false');
  });

  test('sections without real data stay hidden', async ({ page }) => {
    // job-market.data.ts ships empty: the home page falls back to the stats band.
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'The Nigerian tech market is hiring' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Training, building, and scaling across Africa' })).toBeVisible();

    // company-story.data.ts ships empty: no "Our story" timeline.
    await page.goto('/about');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('We help Africa');
    await expect(page.getByText('Our story')).toHaveCount(0);
  });
});
