/**
 * ONMATCH Frontend Auth Client (DEC-12 v0.5 & Approved Approach B — Durable Refresh Fencing Only)
 * - Access Token & CSRF Token are held STRICTLY in JavaScript runtime memory (zero localStorage/sessionStorage).
 * - Implements DEC-12 SEC-05 client single-flight + Web Locks + BroadcastChannel('onmatch-auth') with monotonic eventSeq.
 * - Zero automatic retry of T1 on 503 or dropped HTTP responses (F12-TEST-34 / Approach B fail-closed Full Login).
 */

interface AuthBroadcastMessage {
  type: 'AUTH_REFRESHED' | 'AUTH_LOGOUT';
  eventSeq: number;
  accessToken?: string;
  csrfToken?: string;
}

const AUTH_CHANNEL_NAME = 'onmatch-auth';
const AUTH_LOCK_NAME = 'onmatch-auth-refresh';

class AuthClient {
  private accessToken: string | null = null;
  private csrfToken: string | null = null;
  private lastEventSeq = 0;
  private inFlightRefresh: Promise<boolean> | null = null;
  private channel: BroadcastChannel | null = null;
  private onForceLoginCallback: (() => void) | null = null;

  constructor(private readonly apiBaseUrl: string = import.meta.env?.VITE_API_BASE_URL || '/api/v1') {
    if (typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel(AUTH_CHANNEL_NAME);
      this.channel.onmessage = (event: MessageEvent<AuthBroadcastMessage>) => {
        const msg = event.data;
        if (!msg || typeof msg.eventSeq !== 'number') return;

        // AUTH_LOGOUT always takes precedence (DEC-12 ITR-05)
        if (msg.type === 'AUTH_LOGOUT') {
          this.clearMemoryState();
          this.onForceLoginCallback?.();
          return;
        }

        // Discard stale/out-of-order lower-eventSeq tokens
        if (msg.type === 'AUTH_REFRESHED' && msg.eventSeq > this.lastEventSeq) {
          this.lastEventSeq = msg.eventSeq;
          this.accessToken = msg.accessToken ?? null;
          this.csrfToken = msg.csrfToken ?? null;
        }
      };
    }
  }

  public setOnForceLogin(cb: () => void): void {
    this.onForceLoginCallback = cb;
  }

  public getAccessToken(): string | null {
    return this.accessToken;
  }

  public getCsrfToken(): string | null {
    return this.csrfToken;
  }

  public clearMemoryState(): void {
    this.accessToken = null;
    this.csrfToken = null;
  }

  private broadcast(type: 'AUTH_REFRESHED' | 'AUTH_LOGOUT', tokens?: { accessToken: string; csrfToken: string }): void {
    this.lastEventSeq += 1;
    this.channel?.postMessage({
      type,
      eventSeq: this.lastEventSeq,
      accessToken: tokens?.accessToken,
      csrfToken: tokens?.csrfToken
    } satisfies AuthBroadcastMessage);
  }

  public async login(email: string, password: string): Promise<{ accessToken: string; csrfToken: string }> {
    const res = await fetch(`${this.apiBaseUrl}/auth/login`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!res.ok) {
      throw new Error(`Login failed (${res.status})`);
    }
    const body = (await res.json()) as { data: { accessToken: string; csrfToken: string } };
    this.accessToken = body.data.accessToken;
    this.csrfToken = body.data.csrfToken;
    this.broadcast('AUTH_REFRESHED', body.data);
    return body.data;
  }

  public async logout(): Promise<void> {
    try {
      await fetch(`${this.apiBaseUrl}/auth/logout`, {
        method: 'POST',
        credentials: 'include'
      });
    } finally {
      this.clearMemoryState();
      this.broadcast('AUTH_LOGOUT');
      this.onForceLoginCallback?.();
    }
  }

  public async fetchCsrfAfterReload(): Promise<string | null> {
    try {
      const res = await fetch(`${this.apiBaseUrl}/auth/csrf`, {
        method: 'GET',
        credentials: 'include'
      });
      if (!res.ok) return null;
      const body = (await res.json()) as { data: { csrfToken: string } };
      this.csrfToken = body.data.csrfToken;
      return this.csrfToken;
    } catch {
      return null;
    }
  }

  /**
   * Single-Flight Refresh with Web Locks cross-tab serialization (DEC-12 SEC-05).
   * Zero automatic retries on 503 or network error (F12-TEST-34 / Approach B fail-closed).
   */
  public async refresh(): Promise<boolean> {
    if (this.inFlightRefresh) {
      return this.inFlightRefresh;
    }

    const executeRefresh = async (): Promise<boolean> => {
      if (!this.csrfToken) {
        await this.fetchCsrfAfterReload();
      }
      try {
        const res = await fetch(`${this.apiBaseUrl}/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
          headers: this.csrfToken ? { 'X-CSRF-Token': this.csrfToken } : {}
        });

        if (res.ok) {
          const body = (await res.json()) as { data: { accessToken: string; csrfToken: string } };
          this.accessToken = body.data.accessToken;
          this.csrfToken = body.data.csrfToken;
          this.broadcast('AUTH_REFRESHED', body.data);
          return true;
        }

        // Approved Phase B: 409 CONFLICT (REFRESH_IN_PROGRESS) -> sibling tab is rotating; do not force logout immediately
        if (res.status === 409) {
          return Boolean(this.accessToken);
        }

        // 401 Reuse Detection / Expired or 503 Indeterminate -> 0 auto-retries, clear memory, broadcast logout
        this.clearMemoryState();
        this.broadcast('AUTH_LOGOUT');
        this.onForceLoginCallback?.();
        return false;
      } catch {
        // Event B (Lost HTTP response / network error) -> 0 auto-retries, redirect Full Login
        this.clearMemoryState();
        this.broadcast('AUTH_LOGOUT');
        this.onForceLoginCallback?.();
        return false;
      }
    };

    const runWithLock = async (): Promise<boolean> => {
      if (typeof navigator !== 'undefined' && navigator.locks?.request) {
        return navigator.locks.request(AUTH_LOCK_NAME, async () => executeRefresh());
      }
      return executeRefresh();
    };

    this.inFlightRefresh = runWithLock().finally(() => {
      this.inFlightRefresh = null;
    });
    return this.inFlightRefresh;
  }

  public async fetchWithAuth(input: string, init: RequestInit = {}): Promise<Response> {
    const buildHeaders = () => {
      const headers = new Headers(init.headers);
      if (this.accessToken) headers.set('Authorization', `Bearer ${this.accessToken}`);
      if (this.csrfToken && init.method && init.method.toUpperCase() !== 'GET') {
        headers.set('X-CSRF-Token', this.csrfToken);
      }
      return headers;
    };

    let res = await fetch(input, { ...init, credentials: 'include', headers: buildHeaders() });
    if (res.status === 401) {
      const refreshed = await this.refresh();
      if (refreshed) {
        res = await fetch(input, { ...init, credentials: 'include', headers: buildHeaders() });
      }
    }
    return res;
  }
}

export const authClient = new AuthClient();
