import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { describeError, RequestState } from './portal.interceptor';

interface Session {
  email: string | null;
  isOwner: boolean;
}

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly requests = inject(RequestState);
  private readonly http = inject(HttpClient);
  readonly session = signal<Session | null>(null);
  readonly error = signal('');
  readonly loading = signal(false);
  load() {
    this.error.set('');
    this.loading.set(true);
    this.http.get<Session>('/api/session').subscribe({
      next: (session) => {
        this.session.set(session);
        this.loading.set(false);
      },
      error: (error) => this.fail(error),
    });
  }
  submit(email: string, password: string) {
    this.loading.set(true);
    this.error.set('');
    this.http.post<Session>('/api/session/login', { email: email.trim(), password }).subscribe({
      next: (session) => {
        this.session.set(session);
        this.loading.set(false);
      },
      error: (error) => this.fail(error),
    });
  }
  logout() {
    this.http.post('/api/session/logout', {}).subscribe({
      next: () => location.reload(),
      error: () => this.requests.message.set('Sign out failed. Check the connection and retry.'),
    });
  }
  private fail(error: HttpErrorResponse) {
    this.loading.set(false);
    this.error.set(
      error.status === 401
        ? 'Sign-in failed. Check your credentials or try again later.'
        : describeError(error),
    );
  }
}
