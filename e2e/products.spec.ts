import { expect, test } from './fixtures';

const PRODUCTS: ReadonlyArray<[string, string]> = [
  ['Acadence', 'https://acadence.ng'],
  ['Hospora', 'https://hospora.africa'],
  ['Datara', 'https://datara.ng'],
  ['Komuvo', 'https://getkomuvo.com'],
  ['Ofiis', 'https://ofiis.africa'],
  ['FoodBot', 'https://foodbot.ng'],
];

test.describe('Scalefort products', () => {
  test('the products page lists every live product with a safe external link', async ({ page }) => {
    await page.goto('/products');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Software we build');

    const cards = page.locator('app-product-card');
    await expect(cards).toHaveCount(PRODUCTS.length);

    for (const [name, url] of PRODUCTS) {
      const link = page.getByRole('link', { name: `Visit ${new URL(url).host}` });
      await expect(link, name).toHaveAttribute('href', new RegExp('^' + url.replace(/[.]/g, '\\.') + '/\\?utm_source=scalefort\\.org'));
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
    }
  });

  test('the audience filter narrows the list', async ({ page }) => {
    await page.goto('/products');
    await page.getByRole('group', { name: 'Filter products by audience' }).getByRole('button', { name: 'Healthcare' }).click();
    await expect(page.locator('app-product-card')).toHaveCount(1);
    await expect(page.locator('app-product-card')).toContainText('Hospora');

    await page.getByRole('group', { name: 'Filter products by audience' }).getByRole('button', { name: 'All' }).click();
    await expect(page.locator('app-product-card')).toHaveCount(PRODUCTS.length);
  });

  test('the Products menu lists all six and the home page links to the products page', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Desktop navigation');
    await page.goto('/');
    await page.locator('app-header nav').getByRole('button', { name: 'Products' }).click();
    const menu = page.getByRole('region', { name: 'Products menu' });
    for (const [name] of PRODUCTS) {
      await expect(menu.getByRole('link', { name: new RegExp('^' + name) })).toHaveAttribute('target', '_blank');
    }
    await page.keyboard.press('Escape');

    await expect(page.locator('app-home-products app-product-card')).toHaveCount(PRODUCTS.length);
    await page.locator('app-home-products').getByRole('link', { name: /See all products/ }).click();
    await expect(page).toHaveURL(/\/products$/);
  });
});
