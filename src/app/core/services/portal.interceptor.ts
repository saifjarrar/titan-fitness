import { HttpErrorResponse, HttpResponse, HttpInterceptorFn } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { EMPTY, catchError, finalize, tap, throwError } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class RequestState {
  readonly message = signal('');
  readonly versions = signal<Record<string, number>>({});
  readonly saving = signal(false);
}

export function describeError(error: HttpErrorResponse): string {
  if (error.status === 429) return 'Too many attempts. Wait a minute and try again.';
  if (error.status === 503 && error.error?.detail) return error.error.detail;
  if (error.status === 0 || error.status >= 500)
    return 'Cannot reach the service. Check the API and try again.';
  const errors = error.error?.errors;
  const first = errors && Object.values(errors).flat()[0];
  return error.error?.detail || first || 'The request failed. Please refresh and try again.';
}

export const portalInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith('/api/')) return next(request);
  const state = inject(RequestState);
  const write = request.method !== 'GET';
  const session = request.url.startsWith('/api/session') || request.url.startsWith('/api/access/');
  if (write && state.saving()) return EMPTY;
  if (write) {
    state.saving.set(true);
    state.message.set('');
  }
  return next(request.clone({ setHeaders: { 'X-Titan-Client': 'portal' } })).pipe(
    tap((event) => {
      if (write && event instanceof HttpResponse && !session) {
        const key = request.url.split('/')[2];
        state.versions.update((old) => ({ ...old, [key]: (old[key] ?? 0) + 1 }));
      }
    }),
    catchError((error: HttpErrorResponse) => {
      if (!session && error.status === 401) {
        location.reload();
        return EMPTY;
      }
      if (
        session ||
        !write ||
        request.url.startsWith('/api/accounts/') ||
        request.url === '/api/invitations'
      )
        return throwError(() => error);
      state.message.set(describeError(error));
      return EMPTY;
    }),
    finalize(() => {
      if (write) state.saving.set(false);
    }),
  );
};
