import { Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';
import { apiQuery } from '../../../core/services/api-query';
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

  directory() {
    return apiQuery<ApiList<Plan>>(
      this.url,
      () => ({
        page: this.page(),
        pageSize: this.pageSize(),
        search: this.search().trim(),
        durationMonths: this.duration(),
        accessScope: this.access(),
      }),
      { items: [], total: 0 },
      ['plans'],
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
