import { chooseOption, expect, fakeJwt, fillField, test } from './fixtures';

/** Regression tests for bugs fixed in the site review (Dec 2026). */

test.describe('Site review regressions', () => {
  test('blog newsletter actually subscribes the visitor', async ({ page, api }) => {
    const newsletter = await api.mock('POST', '/forms/newsletter', { json: { success: true, message: 'Subscribed.' } });

    await page.goto('/blog');
    const form = page.locator('form', { has: page.locator('#blog-newsletter-email') });
    await form.getByLabel('Newsletter email').fill('reader@example.com');
    await form.getByRole('button', { name: 'Subscribe Now' }).click();

    await expect(page.getByText('Thanks for subscribing. Look out for our next update.')).toBeVisible();
    expect(newsletter.lastJson()).toEqual({ email: 'reader@example.com' });
  });

  test('contact form submits on the first click straight after typing', async ({ page, api }) => {
    const contact = await api.mock('POST', '/forms/contact', { json: { success: true } });

    await page.goto('/contact');
    const form = page.locator('main form');
    await form.getByLabel('Full Name').fill('Funmi Adeyemi');
    await form.getByLabel('Email', { exact: true }).fill('funmi@example.com');
    await form.getByLabel('Phone').fill('0803 123 4567');
    // Focus is still in the message box (updateOn: 'blur') when the user clicks Send.
    await form.getByLabel('Message').fill('I would like to know more about your programmes.');
    await form.getByRole('button', { name: 'Send Message' }).click();

    await expect.poll(() => contact.count).toBe(1);
    expect(contact.lastJson()).toMatchObject({ phone: '0803 123 4567', email: 'funmi@example.com' });
  });

  test('server validation messages are shown to the user', async ({ page, api }) => {
    await api.mock('POST', '/forms/contact', {
      status: 429,
      json: { success: false, message: 'You have sent several messages recently. Please try again later.' },
    });

    await page.goto('/contact');
    const form = page.locator('main form');
    await form.getByLabel('Full Name').fill('Funmi Adeyemi');
    await form.getByLabel('Email', { exact: true }).fill('funmi@example.com');
    await form.getByLabel('Phone').fill('+44 7700 900123');
    await form.getByLabel('Message').fill('Hello from London, interested in corporate training.');
    await form.getByRole('button', { name: 'Send Message' }).click();

    await expect(page.getByText('You have sent several messages recently. Please try again later.')).toBeVisible();
    // Input is kept so the user can resend.
    await expect(form.getByLabel('Full Name')).toHaveValue('Funmi Adeyemi');
  });

  test('non-admins are sent away from the payouts admin page', async ({ page, api }) => {
    await api.mock('POST', '/authentication/refresh-token', { json: { accessToken: fakeJwt() } });
    const adminList = await api.mock('GET', '/referral/payout-requests', { status: 403, json: { success: false } });

    await page.goto('/admin/payouts');

    await expect(page).toHaveURL(/\/affiliate$/);
    await expect(page.getByText('You do not have access to that page.')).toBeVisible();
    expect(adminList.count).toBeGreaterThan(0);
  });

  test('a rejected logout call does not loop', async ({ page, api }) => {
    await api.mock('POST', '/authentication/login', { json: { success: true, token: fakeJwt() } });
    const logout = await api.mock('POST', '/authentication/logout', { status: 401, json: { success: false } });

    await page.goto('/login');
    await fillField(page.getByLabel('Username or Email'), 'ada@example.com');
    await fillField(page.getByLabel('Password', { exact: true }), 'Correct-Horse-1');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/affiliate$/);

    const header = page.locator('app-header');
    await header.getByRole('button', { name: 'Logout' }).click();
    await expect(header.getByRole('link', { name: 'Login' })).toBeVisible();

    // Give a runaway loop time to show itself.
    await page.waitForTimeout(1500);
    expect(logout.count).toBe(1);
    // The logout call carries the session token (the API endpoint is [Authorize]).
    expect(logout.all[0].headers()['authorization']).toMatch(/^Bearer /);
  });

  test('reopening checkout reuses the application and Escape closes the payment dialog', async ({ page, api }) => {
    const enrolment = await api.mock('POST', '/forms/enrolment', {
      json: { success: true, data: { applicationId: 'app-e2e-dup' } },
    });
    await api.mock('GET', '/pricing', {
      json: { mainOnceAmount: 300000, mainTwiceAmount: 150000, mainThriceAmount: 50000, onceAmount: 0, twiceAmount: 0, thriceAmount: 0 },
    });
    const initPayment = await api.mock('POST', '/payment/initialize-paystack', {
      json: { applicationId: 'app-e2e-dup', authorizationUrl: 'https://checkout.paystack.com/dup', reference: 'ref-dup' },
    });

    await page.goto('/tech-school/apply?track=Frontend%20Engineering');
    await fillField(page.getByLabel('Full Name'), 'Chidi Nwosu');
    await fillField(page.getByLabel('Email', { exact: true }), 'chidi@example.com');
    await fillField(page.getByLabel('Phone', { exact: true }), '0803 123 4567');
    await fillField(page.getByLabel('Current Occupation'), 'Analyst');
    await chooseOption(page.getByLabel('Experience Level'), 'beginner');
    await expect(page.getByRole('radio', { name: /^Frontend Engineering/ })).toBeChecked();

    const submit = page.getByRole('button', { name: 'Submit & Continue to Payment' });
    const dialog = page.getByRole('dialog', { name: 'Pay with Paystack' });

    await submit.click();
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    await submit.click();
    await expect(dialog).toBeVisible();

    expect(enrolment.count).toBe(1);
    expect(initPayment.count).toBe(2);
  });

  test('"Keep reading" opens the next article instead of keeping the old one', async ({ page }) => {
    await page.goto('/blog/become-software-developer-nigeria-2026');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('How to Become a Software Developer');

    const next = page.locator('.bp-more__card').first();
    const nextTitle = (await next.locator('h3').textContent())?.trim() ?? '';
    await next.click();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(nextTitle);
  });
});
