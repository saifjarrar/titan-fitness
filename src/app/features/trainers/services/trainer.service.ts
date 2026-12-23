import { Injectable, signal } from '@angular/core';

import { apiQuery } from '../../../core/services/api-query';
import { Trainer } from '../models/trainer.model';
import { ApiList } from '../../../core/models/api-list.model';
import { ApiCollection } from '../../../core/services/api-collection';

@Injectable({ providedIn: 'root' })
export class TrainerService extends ApiCollection<Trainer> {
  constructor() {
    super('/api/trainers');
  }
  page = signal(1);
  pageSize = signal(5);
  search = signal('');
  branch = signal('');
  status = signal('');

  setSearch(value: string) {
    this.search.set(value);
    this.page.set(1);
  }
  setBranch(value: string) {
    this.branch.set(value);
    this.page.set(1);
  }
  setStatus(value: string) {
    this.status.set(value);
    this.page.set(1);
  }

  directory() {
    return apiQuery<ApiList<Trainer>>(
      this.url,
      () => ({
        page: this.page(),
        pageSize: this.pageSize(),
        search: this.search().trim(),
        branch: this.branch(),
        status: this.status(),
      }),
      { items: [], total: 0 },
      ['trainers'],
    );
  }

  get(id: string) {
    return this.fetch(id);
  }
  create(input: Omit<Trainer, 'id'>) {
    return this.save(input);
  }
  update(id: string, input: Omit<Trainer, 'id'>) {
    return this.save(input, id);
  }
}
