import { of } from 'rxjs';
import { updateById } from '../../../shared/utils/collection';
import { Injectable, signal, computed } from '@angular/core';

import { paginate } from '../../../shared/utils/collection';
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
  specialty = signal('');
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

  readonly results = computed<ApiList<Trainer>>(() => {
    const search = this.search().toLowerCase().trim();
    const filtered = this.records().filter(
      (trainer) =>
        (!search ||
          trainer.name.toLowerCase().includes(search) ||
          trainer.email.toLowerCase().includes(search)) &&
        (!this.branch() || trainer.branch === this.branch()) &&
        (!this.specialty() || trainer.specialty === this.specialty()) &&
        (!this.status() || (this.status() === 'Active' ? trainer.isActive : !trainer.isActive)),
    );
    return paginate(filtered, this.page(), this.pageSize());
  });

  get(id: string) {
    return of(this.items().find((trainer) => trainer.id === id) ?? null);
  }

  create(trainer: Partial<Trainer>) {
    const newTrainer: Trainer = {
      id: `t${Date.now()}`,
      name: trainer.name ?? '',
      specialty: trainer.specialty ?? '',
      branch: trainer.branch ?? 'Downtown Branch',
      email: trainer.email ?? '',
      phone: trainer.phone ?? '',
      isActive: trainer.isActive ?? true,
    };
    this.items.update((items) => [...items, newTrainer]);
    return of(newTrainer);
  }

  update(id: string, changes: Partial<Trainer>) {
    return updateById(this.items, id, changes);
  }
}
