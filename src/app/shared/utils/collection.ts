import { WritableSignal } from '@angular/core';
import { of, throwError } from 'rxjs';
import { ApiList } from '../../core/models/api-list.model';

export function paginate<T>(items: readonly T[], page: number, pageSize: number): ApiList<T> {
  const start = (page - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), total: items.length };
}

export function updateById<T extends { id: string }>(
  collection: WritableSignal<T[]>,
  id: string,
  changes: Partial<T>,
) {
  const items = collection();
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) {
    return throwError(() => new Error('Record not found: ' + id));
  }

  const updated = { ...items[index], ...changes, id };
  collection.set(items.map((item, position) => (position === index ? updated : item)));
  return of(updated);
}
