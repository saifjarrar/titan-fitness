import { of } from 'rxjs';
import { updateById } from '../../../shared/utils/collection';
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
    return of(this.items().find((plan) => plan.id === id) ?? null);
  }

  create(plan: Partial<Plan>) {
    const newPlan: Plan = {
      id: `p${Date.now()}`,
      name: plan.name ?? '',
      price: plan.price ?? 0,
      durationMonths: plan.durationMonths ?? 1,
      isPublished: plan.isPublished ?? false,
      maxFreezeDays: plan.maxFreezeDays ?? 0,
      maxFreezes: plan.maxFreezes ?? 0,
      guestPassQuota: plan.guestPassQuota ?? 0,
      accessScope: plan.accessScope ?? 'All Branches',
    };
    this.items.update((items) => [...items, newPlan]);
    return of(newPlan);
  }

  update(id: string, changes: Partial<Plan>) {
    return updateById(this.items, id, changes);
  }
}
