import { HttpClient } from '@angular/common/http';
import { computed, effect, inject, signal } from '@angular/core';
import { switchMap, timer } from 'rxjs';
import { describeError, RequestState } from './portal.interceptor';

type Params = Record<string, string | number | boolean>;

// The calling component owns the request. Changing filters or leaving the route cancels it.
export function apiQuery<T>(
  url: string | (() => string),
  params: () => Params | null,
  initial: T,
  refreshOn: string[] = [],
) {
  const http = inject(HttpClient);
  const state = inject(RequestState);
  const data = signal<T>(initial);
  const loading = signal(true);
  const error = signal('');
  const attempts = signal(0);
  const version = computed(() => refreshOn.map((key) => state.versions()[key] ?? 0).join(','));
  const request = computed(params, { equal: (a, b) => JSON.stringify(a) === JSON.stringify(b) });

  effect((cleanup) => {
    attempts();
    version();
    const endpoint = typeof url === 'string' ? url : url();
    const values = request();
    error.set('');
    data.set(initial);
    loading.set(values !== null);
    if (!values) return;
    const subscription = timer(values['search'] ? 250 : 0)
      .pipe(switchMap(() => http.get<T>(endpoint, { params: values })))
      .subscribe({
        next: (result) => {
          data.set(result);
          loading.set(false);
        },
        error: (failure) => {
          error.set(failure.status === 404 ? 'Record not found.' : describeError(failure));
          loading.set(false);
        },
      });
    cleanup(() => subscription.unsubscribe());
  });
  return { data: data.asReadonly(), loading, error, retry: () => attempts.update((n) => n + 1) };
}

export function memberOptions() {
  const search = signal('');
  const options = apiQuery<{ id: string; name: string }[]>(
    '/api/options/members',
    () => ({ search: search().trim() }),
    [],
  );
  return { ...options, search };
}
