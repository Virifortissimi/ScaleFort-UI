import { expect, test } from './fixtures';

test.describe('Mobile navigation', () => {
  test('menu opens, navigates, and closes', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('button', { name: 'Toggle navigation menu' }).click();
    const menu = page.getByRole('dialog', { name: 'Navigation menu' });
    await expect(menu).toBeVisible();

    await menu.getByRole('button', { name: 'Company' }).click();
    await menu.getByRole('link', { name: 'Contact' }).click();

    await expect(page).toHaveURL(/\/contact$/);
    await expect(menu).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Get in Touch with Scalefort' })).toBeVisible();
  });

  test('quick-action rail leads to the application form', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('complementary', { name: 'Quick actions' }).getByRole('link', { name: 'Apply' }).click();

    await expect(page).toHaveURL(/\/tech-school\/apply$/);
    await expect(page.getByRole('heading', { name: 'Apply to Scalefort Tech School' })).toBeVisible();
  });

  test('assistant button does not cover the quick-action rail', async ({ page }) => {
    await page.goto('/');

    const assistant = await page.getByRole('button', { name: 'Toggle assistant' }).boundingBox();
    // getByRole skips the rail's hidden desktop layout and finds the visible mobile buttons.
    const rail = await page.getByRole('complementary', { name: 'Quick actions' }).getByRole('link', { name: 'Apply' }).boundingBox();

    expect(assistant).not.toBeNull();
    expect(rail).not.toBeNull();
    expect(assistant!.y + assistant!.height).toBeLessThanOrEqual(rail!.y);
  });
});
