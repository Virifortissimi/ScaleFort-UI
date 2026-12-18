import { expect, test } from './fixtures';

test.describe('Events page', () => {
  test('shows a simple loader, then the upcoming events from the API', async ({ page, api }) => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));

    await page.route('http://127.0.0.1:5277/api/events', async (route) => {
      await gate;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: { 'access-control-allow-origin': '*' },
        body: JSON.stringify({
          success: true,
          data: [
            {
              id: '6760a1b2c3d4e5f601234567',
              title: 'Tech School open day',
              startsAt: '2027-01-20T17:00:00Z',
              location: 'Online',
              summary: 'Tour the three tracks and ask the team anything.',
              sourceUrl: 'https://meet.google.com/abc-defg-hij',
            },
          ],
        }),
      });
    });
    void api;

    await page.goto('/events');
    const loader = page.getByRole('status').filter({ hasText: 'Loading events' });
    await expect(loader).toBeVisible();
    await expect(page.locator('.animate-pulse')).toHaveCount(0);

    release();
    await expect(loader).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Tech School open day' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Reserve a Seat/ })).toHaveAttribute(
      'href',
      'https://meet.google.com/abc-defg-hij'
    );
  });

  test('shows the empty state when there are no events', async ({ page, api }) => {
    await api.mock('GET', '/events', { json: { success: true, data: [] } });

    await page.goto('/events');
    await expect(page.getByRole('heading', { name: 'No Upcoming Events' })).toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: 'Loading events' })).toHaveCount(0);
  });
});
