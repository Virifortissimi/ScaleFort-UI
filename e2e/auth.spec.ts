import { expect, fakeJwt, fillField, test } from './fixtures';

test.describe('Login', () => {
  test('validates input when the user tries to submit', async ({ page, api }) => {
    const login = await api.mock('POST', '/authentication/login', { json: { success: true, token: fakeJwt() } });
    await page.goto('/login');
    const submit = page.getByRole('button', { name: 'Sign in' });

    // The button stays clickable; clicking it reveals what is missing instead of silently doing nothing.
    await expect(submit).toBeEnabled();
    await submit.click();

    await expect(page.getByText('Please enter your password.')).toBeVisible();
    expect(login.count).toBe(0);
  });

  test('signs in, returns to the requested page, and signs out', async ({ page, api }) => {
    const login = await api.mock('POST', '/authentication/login', { json: { success: true, token: fakeJwt() } });
    const logout = await api.mock('POST', '/authentication/logout', { json: { success: true } });

    // Visiting a protected page first records where to return after sign-in.
    await page.goto('/affiliate');
    await expect(page).toHaveURL(/\/login\?returnUrl=/);

    await fillField(page.getByLabel('Username or Email'), 'ada@example.com');
    await fillField(page.getByLabel('Password', { exact: true }), 'Correct-Horse-1');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page).toHaveURL(/\/affiliate$/);
    await expect(page.getByText('Signed in successfully.')).toBeVisible();
    expect(login.lastJson()).toEqual({ username: 'ada@example.com', password: 'Correct-Horse-1' });

    const header = page.locator('app-header');
    await expect(header.getByRole('link', { name: 'Dashboard' })).toBeVisible();

    await header.getByRole('button', { name: 'Logout' }).click();

    await expect(header.getByRole('link', { name: 'Login' })).toBeVisible();
    expect(logout.count).toBe(1);
  });

  test('shows the server error when credentials are rejected', async ({ page, api }) => {
    await api.mock('POST', '/authentication/login', {
      status: 401,
      json: { success: false, message: 'Invalid username or password.' },
    });

    await page.goto('/login');
    await fillField(page.getByLabel('Username or Email'), 'ada@example.com');
    await fillField(page.getByLabel('Password', { exact: true }), 'Wrong-Password-1');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page.locator('form').getByRole('alert')).toHaveText('Invalid username or password.');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('offers to resend the confirmation email for unconfirmed accounts', async ({ page, api }) => {
    await api.mock('POST', '/authentication/login', {
      status: 403,
      json: { success: false, message: 'Please confirm your email first.', data: { code: 'email_confirmation_required' } },
    });
    const resend = await api.mock('POST', '/authentication/resend-confirmation', {
      json: { success: true, message: 'A new confirmation email is on its way.' },
    });

    await page.goto('/login');
    await fillField(page.getByLabel('Username or Email'), 'ada@example.com');
    await fillField(page.getByLabel('Password', { exact: true }), 'Correct-Horse-1');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await page.getByRole('button', { name: 'Resend confirmation email' }).click();

    await expect(page.getByRole('status').filter({ hasText: 'A new confirmation email is on its way.' })).toBeVisible();
    expect(resend.count).toBe(1);
  });

  test('completes a two-factor sign-in', async ({ page, api }) => {
    await api.mock('POST', '/authentication/login', {
      json: { success: true, requiresTwoFactor: true, twoFactorToken: 'challenge-123', email: 'ada@example.com' },
    });
    const verify = await api.mock('POST', '/authentication/two-factor/login/verify', {
      json: { success: true, token: fakeJwt() },
    });

    await page.goto('/login');
    await fillField(page.getByLabel('Username or Email'), 'ada@example.com');
    await fillField(page.getByLabel('Password', { exact: true }), 'Correct-Horse-1');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page).toHaveURL(/\/verify-2fa\?/);
    await expect(page.getByText('We sent a code to ad*@example.com')).toBeVisible();

    await fillField(page.getByLabel('Verification code'), '482913');
    await page.getByRole('button', { name: 'Verify and sign in' }).click();

    await expect(page).toHaveURL(/\/affiliate$/);
    expect(verify.lastJson()).toEqual({ twoFactorToken: 'challenge-123', code: '482913' });
  });
});

test.describe('Registration', () => {
  test('creates an account and asks the user to confirm their email', async ({ page, api }) => {
    const register = await api.mock('POST', '/authentication/register', {
      json: { success: true, message: 'Account created. Check your inbox to confirm your email.' },
    });

    await page.goto('/register');
    await fillField(page.getByLabel('Full name'), 'Ada Okafor');
    await fillField(page.getByLabel('Email address', { exact: true }), 'ada.okafor@example.com');
    await fillField(page.getByLabel('Password', { exact: true }), 'Str0ng!Pass');
    await fillField(page.getByLabel('Confirm password'), 'Str0ng!Pass');
    await page.getByRole('button', { name: 'Create account' }).click();

    await expect(page).toHaveURL(/\/login\?confirmation=pending&email=ada\.okafor(%40|@)example\.com/);
    await expect(page.getByText('Check your email to confirm your account before signing in.')).toBeVisible();
    await expect(page.getByLabel('Username or Email')).toHaveValue('ada.okafor@example.com');

    expect(register.lastJson()).toMatchObject({
      username: 'ada_okafor',
      email: 'ada.okafor@example.com',
      firstName: 'Ada',
      lastName: 'Okafor',
      password: 'Str0ng!Pass',
      confirmPassword: 'Str0ng!Pass',
    });
  });

  test('rejects weak passwords and mismatched confirmation', async ({ page, api }) => {
    const register = await api.mock('POST', '/authentication/register', { json: { success: true } });

    await page.goto('/register');
    await fillField(page.getByLabel('Full name'), 'Ada Okafor');
    await fillField(page.getByLabel('Email address', { exact: true }), 'ada@example.com');

    await fillField(page.getByLabel('Password', { exact: true }), 'password');
    await page.getByLabel('Password', { exact: true }).blur();
    await expect(page.getByRole('alert').filter({ hasText: 'Use 8+ characters' })).toBeVisible();

    await fillField(page.getByLabel('Password', { exact: true }), 'Str0ng!Pass');
    await fillField(page.getByLabel('Confirm password'), 'Different!1');
    await page.getByLabel('Confirm password').blur();
    await expect(page.getByText('Passwords must match.')).toBeVisible();

    await page.getByRole('button', { name: 'Create account' }).click();

    await expect(page.locator('form').getByText('Passwords do not match.')).toBeVisible();
    expect(register.count).toBe(0);
  });
});
