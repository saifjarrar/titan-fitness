import { Injectable, signal, computed } from '@angular/core';
import { of } from 'rxjs';
import { paginate, updateById } from '../../../shared/utils/collection';
import { Trainer } from '../models/trainer.model';
import { ApiList } from '../../../core/models/api-list.model';
import trainersData from '../../../../assets/data/trainers.json';

@Injectable({ providedIn: 'root' })
export class TrainerService {
  private data = signal<Trainer[]>([...trainersData]);
  readonly records = this.data.asReadonly();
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
    const filtered = this.data().filter(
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

  list() {
    return of(this.results());
  }

  get(id: string) {
    return of(this.data().find((trainer) => trainer.id === id) ?? null);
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
    this.data.update((items) => [...items, newTrainer]);
    return of(newTrainer);
  }

  update(id: string, changes: Partial<Trainer>) {
    return updateById(this.data, id, changes);
  }
}
