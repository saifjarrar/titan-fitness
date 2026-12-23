import { ApiList } from '../../core/models/api-list.model';

export function paginate<T>(items: readonly T[], page: number, pageSize: number): ApiList<T> {
  const start = (page - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), total: items.length };
}
