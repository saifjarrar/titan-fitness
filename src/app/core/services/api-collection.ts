import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, signal } from '@angular/core';
import { catchError, EMPTY, of, tap } from 'rxjs';
import { RequestState, describeError } from './portal.interceptor';

export abstract class ApiCollection<T extends { id: string }> {
  protected readonly http = inject(HttpClient);
  private readonly requests = inject(RequestState);
  protected readonly items = signal<T[]>([]);
  readonly records = this.items.asReadonly();
  protected constructor(protected readonly url: string) {}

  load() {
    return this.http.get<T[]>(this.url).pipe(tap((items) => this.items.set(items)));
  }

  protected fetch(id: string) {
    return this.http.get<T>(this.url + '/' + encodeURIComponent(id)).pipe(
      tap((item) => this.remember(item)),
      catchError((error: HttpErrorResponse) => {
        if (error.status === 404) return of(null);
        this.requests.message.set(describeError(error));
        return EMPTY;
      }),
    );
  }

  protected save(input: object, id?: string) {
    const request = id
      ? this.http.put<T>(this.url + '/' + encodeURIComponent(id), input)
      : this.http.post<T>(this.url, input);
    return request.pipe(tap((item) => this.remember(item)));
  }

  protected remember(item: T) {
    this.items.update((items) =>
      items.some((old) => old.id === item.id)
        ? items.map((old) => (old.id === item.id ? item : old))
        : [item, ...items],
    );
  }
}
