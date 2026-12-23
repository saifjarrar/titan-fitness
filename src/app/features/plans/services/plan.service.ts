import { Injectable, signal, computed } from '@angular/core';
import { EMPTY, expand, map, reduce, tap } from 'rxjs';
import { paginate } from '../../../shared/utils/collection';
import { Plan } from '../models/plan.model';
import { ApiList } from '../../../core/models/api-list.model';
import { ApiCollection } from '../../../core/services/api-collection';

@Injectable({ providedIn: 'root' })
export class PlanService extends ApiCollection<Plan> {
  constructor() {
    super('/api/plans');
  }
  page = signal(1);
  pageSize = signal(5);
  search = signal('');
  duration = signal('');
  access = signal('');
  status = signal('');

  setSearch(value: string) {
    this.search.set(value);
    this.page.set(1);
  }
  setDuration(value: string) {
    this.duration.set(value);
    this.page.set(1);
  }
  setAccess(value: string) {
    this.access.set(value);
    this.page.set(1);
  }

  readonly results = computed<ApiList<Plan>>(() => {
    const search = this.search().toLowerCase().trim();
    const filtered = this.records().filter(
      (plan) =>
        (!search || plan.name.toLowerCase().includes(search)) &&
        (!this.duration() || String(plan.durationMonths) === this.duration()) &&
        (!this.access() || plan.accessScope === this.access()) &&
        (!this.status() || (this.status() === 'Published' ? plan.isPublished : !plan.isPublished)),
    );
    return paginate(filtered, this.page(), this.pageSize());
  });

  override load() {
    const pageSize = 200;
    const page = (number: number) =>
      this.http.get<ApiList<Plan>>(this.url, { params: { page: number, pageSize } });
    return page(1).pipe(
      expand((result, index) =>
        result.items.length && (index + 1) * pageSize < result.total ? page(index + 2) : EMPTY,
      ),
      map((result) => result.items),
      reduce((items, chunk) => items.concat(chunk), [] as Plan[]),
      tap((items) => this.items.set(items)),
    );
  }
  get(id: string) {
    return this.fetch(id);
  }
  create(input: Omit<Plan, 'id'>) {
    return this.save(input).pipe(tap(() => this.page.set(1)));
  }
  update(id: string, input: Omit<Plan, 'id'>) {
    return this.save(input, id);
  }
}
