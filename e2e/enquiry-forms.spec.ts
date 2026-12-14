import type { Page } from '@playwright/test';
import { chooseOption, expect, fillField, test } from './fixtures';

const contact = {
  name: 'Funmi Adeyemi',
  email: 'funmi@acme.ng',
  phone: '+2349087654321',
  message: 'We would like to discuss a delivery partnership for Q1.',
};

async function fillContactBasics(page: Page): Promise<void> {
  const form = page.locator('app-get-in-touch form');
  await fillField(form.getByLabel('Full Name'), contact.name);
  await fillField(form.getByLabel('Email', { exact: true }), contact.email);
  await fillField(form.getByLabel('Phone'), contact.phone);
  await fillField(form.getByLabel('Message'), contact.message);
}

test.describe('Enquiry forms', () => {
  test('general contact form sends a message and resets', async ({ page, api }) => {
    const request = await api.mock('POST', '/forms/contact', {
      json: { success: true, message: 'Thanks Funmi, we will reply within 1 business day.' },
    });

    await page.goto('/contact');
    await expect(page.getByRole('heading', { name: 'Get in Touch with Scalefort' })).toBeVisible();

    await fillContactBasics(page);
    await page.getByRole('button', { name: 'Send Message' }).click();

    await expect(page.getByText('Thanks Funmi, we will reply within 1 business day.')).toBeVisible();
    expect(request.lastJson()).toMatchObject({ ...contact, enquiryType: 'General' });
    await expect(page.getByLabel('Full Name')).toHaveValue('');
  });

  test('IT services quote requires a budget', async ({ page, api }) => {
    const request = await api.mock('POST', '/forms/quote', { json: { success: true } });

    await page.goto('/it-services/quote');
    await expect(page.getByRole('heading', { name: 'Tell Us About Your Project' })).toBeVisible();
    await expect(page.getByLabel('Enquiry Type')).toHaveValue('IT Services');

    await fillContactBasics(page);
    const submit = page.getByRole('button', { name: 'Request Quote' });
    await submit.click();
    await expect(page.getByText('Please select a budget range.')).toBeVisible();
    expect(request.count).toBe(0);

    await chooseOption(page.getByLabel('Budget Range'), 'NGN 2M-NGN 10M');
    await submit.click();

    await expect(page.getByText("Your request has been sent. We'll get back within 1 business day.")).toBeVisible();
    expect(request.lastJson()).toMatchObject({ enquiryType: 'IT Services', budgetRange: 'NGN 2M-NGN 10M' });
  });

  test('corporate training enquiry requires sector and start date', async ({ page, api }) => {
    const request = await api.mock('POST', '/forms/corporate', { json: { success: true } });

    await page.goto('/corporate-training/apply');
    await expect(page.getByRole('heading', { name: 'Plan Training for Your Team' })).toBeVisible();

    await fillContactBasics(page);
    const submit = page.getByRole('button', { name: 'Submit Enquiry' });
    await submit.click();
    await expect(page.getByText('Please choose a sector.')).toBeVisible();
    await expect(page.getByText('Please pick a preferred start date.')).toBeVisible();
    expect(request.count).toBe(0);

    await chooseOption(page.getByLabel('Company Sector'), 'Financial Services');
    await fillField(page.getByLabel('Preferred Start Date'), '2027-01-11');
    await submit.click();

    await expect(page.getByText("Your request has been sent. We'll get back within 1 business day.")).toBeVisible();
    expect(request.lastJson()).toMatchObject({
      enquiryType: 'Corporate Training',
      companySector: 'Financial Services',
      preferredStartDate: '2027-01-11',
    });
  });

  test('keeps the user input when submission fails', async ({ page, api }) => {
    await api.mock('POST', '/forms/contact', { status: 500, json: { success: false } });

    await page.goto('/contact');
    await fillContactBasics(page);
    await page.getByRole('button', { name: 'Send Message' }).click();

    await expect(page.getByText('Submission failed. Please try again.')).toBeVisible();
    await expect(page.getByLabel('Full Name')).toHaveValue(contact.name);
    await expect(page.getByRole('button', { name: 'Send Message' })).toBeEnabled();
  });
});

test.describe('Newsletter', () => {
  test('footer signup subscribes the email address', async ({ page, api }) => {
    const request = await api.mock('POST', '/forms/newsletter', { json: { success: true } });

    await page.goto('/faq');
    const footer = page.locator('app-footer');
    await fillField(footer.getByPlaceholder('you@example.com'), 'reader@example.com');
    await footer.getByRole('button', { name: 'Subscribe' }).click();

    await expect(footer.getByText('Thanks for subscribing.')).toBeVisible();
    expect(request.lastJson()).toEqual({ email: 'reader@example.com' });
  });
});
