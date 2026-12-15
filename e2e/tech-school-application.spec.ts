import type { Page } from '@playwright/test';
import { chooseOption, expect, fillField, test } from './fixtures';

const applicant = {
  name: 'Chidi Nwosu',
  email: 'chidi.nwosu@example.com',
  phone: '08031234567',
  occupation: 'Customer support lead',
};

async function completePersonalDetails(page: Page): Promise<void> {
  await fillField(page.getByLabel('Full Name'), applicant.name);
  await fillField(page.getByLabel('Email', { exact: true }), applicant.email);
  await fillField(page.getByLabel('Phone', { exact: true }), applicant.phone);
}

async function completeBackground(page: Page, track = 'Coding with AI'): Promise<void> {
  await fillField(page.getByLabel('Current Occupation'), applicant.occupation);
  await chooseOption(page.getByLabel('Experience Level'), 'beginner');
  await page.getByRole('radio', { name: new RegExp('^' + track.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).check({ force: true }); // the card around the radio takes the click, as it does for a real user
}

const submitButton = (page: Page) => page.getByRole('button', { name: 'Submit & Continue to Payment' });

test.describe('Tech School application', () => {
  test('applicant applies, pays via Paystack, and sees confirmation', async ({ page, api }) => {
    const enrolment = await api.mock('POST', '/forms/enrolment', {
      json: { success: true, data: { applicationId: 'app-e2e-001' } },
    });
    await api.mock('GET', '/pricing', {
      json: {
        id: 'pricing-1',
        referralId: '',
        mainOnceAmount: 300000,
        mainTwiceAmount: 150000,
        mainThriceAmount: 50000,
        onceAmount: 0,
        twiceAmount: 0,
        thriceAmount: 0,
      },
    });
    const initPayment = await api.mock('POST', '/payment/initialize-paystack', {
      json: {
        applicationId: 'app-e2e-001',
        authorizationUrl: 'https://checkout.paystack.com/e2e-access-code',
        accessCode: 'e2e-access-code',
        reference: 'ref-e2e-001',
      },
    });
    const verifyPayment = await api.mock('GET', '/payment/verify-paystack-payment', { body: 'Payment verified' });
    await api.mock('GET', '/forms/payment-status/app-e2e-001', {
      json: {
        success: true,
        data: {
          applicationId: 'app-e2e-001',
          amount: 150000,
          isPaid: true,
          isVerified: true,
          paymentReferenceCode: 'ref-e2e-001',
          paidAt: '2026-10-04T10:00:00Z',
        },
      },
    });

    await page.goto('/tech-school/apply');
    await expect(page.getByRole('heading', { name: 'Apply to Scalefort Tech School' })).toBeVisible();

    await completePersonalDetails(page);
    await completeBackground(page);

    // Choose the instalment plan and check the live summary follows.
    await page.locator('label.choice', { hasText: 'Instalment' }).click();
    const summary = page.locator('form aside article').first();
    await expect(summary).toContainText('Coding with AI');
    await expect(summary).toContainText('NGN 150,000');
    // Prices exclude VAT; the summary adds 7.5% and the client still sends the pre-VAT amount (the API adds VAT).
    await expect(summary).toContainText('VAT (7.5%)');
    await expect(summary).toContainText('NGN 11,250');
    await expect(summary).toContainText('NGN 161,250');

    await submitButton(page).click();

    const paymentDialog = page.getByRole('dialog', { name: 'Pay with Paystack' });
    await expect(paymentDialog).toBeVisible();

    expect(enrolment.lastJson()).toMatchObject({
      name: applicant.name,
      email: applicant.email,
      phone: applicant.phone,
      occupation: applicant.occupation,
      experience: 'beginner',
      track: 'Coding with AI',
      plan: 'instalment',
    });
    expect(initPayment.all[0].url()).toContain('applicationId=app-e2e-001');
    expect(initPayment.lastJson()).toMatchObject({ customerEmail: applicant.email, amount: 150000, currency: 'NGN' });

    await paymentDialog.getByRole('button', { name: 'I have completed payment' }).click();

    await expect(page).toHaveURL(/\/payment\/success\?applicationId=app-e2e-001/);
    await expect(page.getByText('Payment Successful')).toBeVisible();
    await expect(page.getByText('app-e2e-001')).toBeVisible();
    await expect(page.getByText('NGN 150,000')).toBeVisible();
    expect(verifyPayment.all[0].url()).toContain('reference=ref-e2e-001');
  });

  test('shows every missing field on one page and does not submit', async ({ page, api }) => {
    const enrolment = await api.mock('POST', '/forms/enrolment', { json: { success: true, data: { applicationId: 'x' } } });
    await page.goto('/tech-school/apply');

    // All three sections are on the page at once: no steps.
    await expect(page.getByLabel('Full Name')).toBeVisible();
    await expect(page.getByLabel('Current Occupation')).toBeVisible();
    await expect(page.getByRole('radio', { name: /^Coding with AI/ })).toBeAttached();
    await expect(page.locator('form').getByRole('button', { name: 'Continue', exact: true })).toHaveCount(0);

    await submitButton(page).click();
    await expect(page.getByText('Please enter your full name (2-100 characters).')).toBeVisible();
    await expect(page.getByText('Please enter a valid email address.')).toBeVisible();
    await expect(page.getByText('Enter a valid Nigerian mobile number, e.g. 0803 123 4567.')).toBeVisible();
    await expect(page.getByText('Please enter your current occupation.')).toBeVisible();
    await expect(page.getByText('Please select a track.')).toBeVisible();
    // Focus moves to the first field that needs attention.
    await expect(page.getByLabel('Full Name')).toBeFocused();

    await completePersonalDetails(page);
    await fillField(page.getByLabel('Phone', { exact: true }), '12345');
    await submitButton(page).click();
    await expect(page.getByText('Enter a valid Nigerian mobile number, e.g. 0803 123 4567.')).toBeVisible();
    expect(enrolment.count).toBe(0);
  });

  test('keeps a draft across reloads and honours track/plan links', async ({ page }) => {
    // Old track names in links still resolve to the renamed track.
    await page.goto('/tech-school/apply?track=Backend%20Development%20(.NET)&plan=secure_slot');

    await completePersonalDetails(page);
    await expect(page.getByRole('radio', { name: /^\.NET Engineering/ })).toBeChecked();

    await page.reload();

    // Details are restored from the local draft.
    await expect(page.getByRole('radio', { name: /^\.NET Engineering/ })).toBeChecked();
    await expect(page.getByLabel('Full Name')).toHaveValue(applicant.name);

    await completeBackground(page, '.NET Engineering');
    const summary = page.locator('form aside article').first();
    await expect(summary).toContainText('Secure Slot');
    await expect(summary).toContainText('NGN 50,000');
  });

  test('shows an error when the application cannot be submitted', async ({ page, api }) => {
    await api.mock('POST', '/forms/enrolment', { status: 500, json: { success: false } });

    await page.goto('/tech-school/apply');
    await completePersonalDetails(page);
    await completeBackground(page);
    await submitButton(page).click();

    await expect(page.locator('form').getByRole('alert')).toHaveText(
      "We couldn't submit your application right now. Please try again."
    );
    await expect(page.getByRole('dialog', { name: 'Pay with Paystack' })).toBeHidden();
  });
});
