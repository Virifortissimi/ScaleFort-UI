import { test as base, expect, type Locator, type Page, type Request, type Route } from '@playwright/test';

/** Must match `apiBaseUrl` in src/environments/environment.ts. */
export const API_BASE = 'http://127.0.0.1:5277/api';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface MockResponse {
  status?: number;
  json?: unknown;
  body?: string;
}

/** Requests captured by a mock, so tests can assert on what the UI sent. */
export class CapturedRequests {
  readonly all: Request[] = [];

  get count(): number {
    return this.all.length;
  }

  lastJson<T = Record<string, unknown>>(): T {
    const last = this.all.at(-1);
    if (!last) {
      throw new Error('No request was captured.');
    }
    return last.postDataJSON() as T;
  }
}

/**
 * Stubs the Scalefort API at the network layer. Every API call that a test has not
 * mocked explicitly gets a 404, and the silent token refresh made on app start-up
 * gets a 401 so each test begins signed out.
 */
export class ApiMock {
  constructor(private readonly page: Page) {}

  async install(): Promise<void> {
    // Keep tests hermetic: no analytics, Calendly or real Paystack checkout.
    await this.page.route(/googletagmanager\.com|google-analytics\.com|calendly\.com|paystack\.(com|co)/, (route) =>
      route.abort()
    );

    await this.page.route(`${API_BASE}/**`, (route) => {
      const url = route.request().url();
      if (url.includes('/authentication/refresh-token')) {
        return this.fulfill(route, { status: 401, json: { error: 'No active session' } });
      }
      return this.fulfill(route, { status: 404, json: { success: false, message: `Not mocked in e2e: ${url}` } });
    });
  }

  /**
   * Mock one endpoint. `path` is relative to API_BASE and matches as a prefix,
   * ignoring the query string. Mocks registered later take priority.
   */
  async mock(method: HttpMethod, path: string, response: MockResponse): Promise<CapturedRequests> {
    const captured = new CapturedRequests();
    const target = `${API_BASE}${path}`;

    await this.page.route(
      (url) => url.toString().split('?')[0].startsWith(target),
      (route) => {
        const request = route.request();
        if (request.method() === 'OPTIONS') {
          return this.fulfill(route, { status: 204 });
        }
        if (request.method() !== method) {
          return route.fallback();
        }
        captured.all.push(request);
        return this.fulfill(route, response);
      }
    );

    return captured;
  }

  private fulfill(route: Route, response: MockResponse): Promise<void> {
    const request = route.request();
    const origin = request.headers()['origin'] ?? '*';
    const headers = {
      // The app sends credentialed requests, so the origin must be echoed back.
      'access-control-allow-origin': origin,
      'access-control-allow-credentials': 'true',
      'access-control-allow-headers': request.headers()['access-control-request-headers'] ?? '*',
      'access-control-allow-methods': 'GET,POST,PUT,DELETE,OPTIONS',
    };

    if (request.method() === 'OPTIONS') {
      return route.fulfill({ status: 204, headers });
    }

    if (response.json !== undefined) {
      return route.fulfill({ status: response.status ?? 200, headers, contentType: 'application/json', body: JSON.stringify(response.json) });
    }

    return route.fulfill({ status: response.status ?? 200, headers, contentType: 'text/plain', body: response.body ?? '' });
  }
}

/** An unsigned JWT the UI accepts as a usable session token. */
export function fakeJwt(expiresInMinutes = 60): string {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const exp = Math.floor(Date.now() / 1000) + expiresInMinutes * 60;
  return `${encode({ alg: 'none', typ: 'JWT' })}.${encode({ sub: 'e2e-user', exp })}.signature`;
}

/**
 * Type like a user: no explicit blur. Many forms use `updateOn: 'blur'`, and clicking the submit
 * button is what commits the last field; tests must exercise that path (it once swallowed the first click).
 */
export async function fillField(field: Locator, value: string): Promise<void> {
  await field.fill(value);
}

export async function chooseOption(select: Locator, value: string): Promise<void> {
  await select.focus();
  await select.selectOption(value);
}

export const test = base.extend<{ api: ApiMock }>({
  // `auto` so every test runs against the stubbed API, even if it never touches `api`.
  api: [
    async ({ page }, use) => {
      const api = new ApiMock(page);
      await api.install();
      await use(api);
    },
    { auto: true },
  ],
});

export { expect };
