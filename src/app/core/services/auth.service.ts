import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  ApiResponse,
  ApiService,
  AuthData,
  ForgotPasswordPayload,
  LoginPayload,
  RequestEmailChangePayload,
  RegisterPayload,
  ResendConfirmationPayload,
  ResetPasswordPayload,
  TwoFactorChallengePayload,
  TwoFactorCodePayload,
  TwoFactorLoginPayload,
  TwoFactorSetupPayload,
} from './api.service';
import { Observable, catchError, finalize, map, of, shareReplay, switchMap, tap, timeout } from 'rxjs';
import { clearLegacyAuthStorage, isJwtUsable } from '../utils/auth-token.util';

/** Set while this browser holds a (refresh-cookie) session, so anonymous visitors skip refresh calls. */
const SESSION_HINT_KEY = 'scalefort_has_session';
/** Render can take a while to wake; never let a refresh hang the UI longer than this. */
const REFRESH_TIMEOUT_MS = 8000;

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly platformId = inject(PLATFORM_ID);
  private refreshRequest$: Observable<string | null> | null = null;
  private startupRefreshDone = false;
  private loggingOut = false;

  readonly token = signal<string | null>(null);
  readonly isAuthenticated = computed(() => isJwtUsable(this.token()));

  /**
   * Restore the session in the background. This used to be awaited by APP_INITIALIZER, which held
   * the whole site on a blank screen until the API answered (30s+ when the API is cold).
   */
  init(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    clearLegacyAuthStorage();
    this.ensureValidAccessToken(true).subscribe();
  }

  login(payload: LoginPayload): Observable<ApiResponse<AuthData>> {
    return this.api.login(payload).pipe(
      tap((response) => {
        if (response.data?.token) {
          this.setSession(response.data.token);
        }
      })
    );
  }

  register(payload: RegisterPayload): Observable<ApiResponse<AuthData>> {
    return this.api.register(payload).pipe(
      tap((response) => {
        if (response.data?.token) {
          this.setSession(response.data.token);
        }
      })
    );
  }

  confirmEmail(userId: string, token: string): Observable<ApiResponse> {
    return this.api.confirmEmail(userId, token);
  }

  confirmEmailChange(userId: string, newEmail: string, token: string): Observable<ApiResponse> {
    return this.api.confirmEmailChange(userId, newEmail, token);
  }

  resendConfirmation(payload: ResendConfirmationPayload): Observable<ApiResponse> {
    return this.api.resendConfirmation(payload);
  }

  forgotPassword(payload: ForgotPasswordPayload): Observable<ApiResponse> {
    return this.api.forgotPassword(payload);
  }

  resetPassword(payload: ResetPasswordPayload): Observable<ApiResponse> {
    return this.api.resetPassword(payload);
  }

  requestEmailChange(payload: RequestEmailChangePayload): Observable<ApiResponse> {
    return this.api.requestEmailChange(payload);
  }

  beginEmailTwoFactorSetup(payload: TwoFactorSetupPayload): Observable<ApiResponse> {
    return this.api.beginEmailTwoFactorSetup(payload);
  }

  resendEmailTwoFactorSetupCode(): Observable<ApiResponse> {
    return this.api.resendEmailTwoFactorSetupCode();
  }

  enableEmailTwoFactor(payload: TwoFactorCodePayload): Observable<ApiResponse> {
    return this.api.enableEmailTwoFactor(payload);
  }

  disableEmailTwoFactor(payload: TwoFactorSetupPayload): Observable<ApiResponse> {
    return this.api.disableEmailTwoFactor(payload);
  }

  verifyTwoFactorLogin(payload: TwoFactorLoginPayload): Observable<ApiResponse<AuthData>> {
    return this.api.verifyTwoFactorLogin(payload).pipe(
      tap((response) => {
        if (response.data?.token) {
          this.setSession(response.data.token);
        }
      })
    );
  }

  resendTwoFactorLoginCode(payload: TwoFactorChallengePayload): Observable<ApiResponse> {
    return this.api.resendTwoFactorLoginCode(payload);
  }

  logout(): void {
    const currentToken = this.token();
    this.token.set(null);
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.setSessionHint(false);
    clearLegacyAuthStorage();

    // Several requests can 401 at once; only one logout call should go out.
    if (this.loggingOut) {
      return;
    }
    this.loggingOut = true;
    // An expired access token cannot authorize the logout call, so mint one from the refresh cookie first.
    const token$ = isJwtUsable(currentToken)
      ? of(currentToken)
      : this.api.refreshAuthToken(currentToken).pipe(
          timeout(REFRESH_TIMEOUT_MS),
          map((response) => response.data?.token ?? null),
          catchError(() => of(null))
        );
    token$
      .pipe(
        switchMap((token) => this.api.logout(token)),
        finalize(() => (this.loggingOut = false))
      )
      .subscribe({
        error: () => {
          // Ignore logout API failures during local sign-out.
        },
      });
  }

  syncSession(data?: AuthData): void {
    if (data?.token) {
      this.setSession(data.token);
    }
  }

  logoutOtherDevices(): Observable<ApiResponse<AuthData>> {
    return this.api.logoutOtherDevices().pipe(
      tap((response) => {
        if (response.data?.token) {
          this.setSession(response.data.token);
        }
      })
    );
  }

  /**
   * A usable access token, refreshing via the HttpOnly cookie when needed. After the first
   * (startup) attempt, refreshes are skipped for visitors who have never signed in.
   */
  ensureValidAccessToken(force = false): Observable<string | null> {
    const token = this.token();
    if (isJwtUsable(token)) {
      return of(token);
    }

    if (this.refreshRequest$) {
      return this.refreshRequest$;
    }

    if (!force && this.startupRefreshDone && !this.hasSessionHint()) {
      return of(null);
    }

    this.refreshRequest$ = this.api.refreshAuthToken(token).pipe(
      timeout(REFRESH_TIMEOUT_MS),
      map((response) => {
        if (!response.success || !response.data?.token) {
          this.token.set(null);
          this.setSessionHint(false);
          return null;
        }

        this.setSession(response.data.token);
        return response.data.token;
      }),
      catchError(() => {
        this.token.set(null);
        return of(null);
      }),
      finalize(() => {
        this.refreshRequest$ = null;
        this.startupRefreshDone = true;
      }),
      shareReplay(1)
    );

    return this.refreshRequest$;
  }

  private hasSessionHint(): boolean {
    try {
      return window.localStorage.getItem(SESSION_HINT_KEY) === '1';
    } catch {
      return true; // Storage unavailable: fall back to always trying.
    }
  }

  private setSessionHint(active: boolean): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    try {
      if (active) {
        window.localStorage.setItem(SESSION_HINT_KEY, '1');
      } else {
        window.localStorage.removeItem(SESSION_HINT_KEY);
      }
    } catch {
      // Ignore storage failures.
    }
  }

  private setSession(token: string): void {
    if (!isJwtUsable(token)) {
      this.token.set(null);
      return;
    }

    if (isPlatformBrowser(this.platformId)) {
      clearLegacyAuthStorage();
      this.setSessionHint(true);
    }

    this.token.set(token);
  }
}
