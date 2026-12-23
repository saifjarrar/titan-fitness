import { Injectable, signal } from '@angular/core';
import { ApiCollection } from '../../../core/services/api-collection';
import { FitnessClass } from '../models/fitness-class.model';
import { apiQuery } from '../../../core/services/api-query';
export type ClassInput = Omit<
  FitnessClass,
  'id' | 'enrolled' | 'trainer' | 'status' | 'waitlist' | 'trainerId'
> & { trainerId: string };

@Injectable({ providedIn: 'root' })
export class ClassService extends ApiCollection<FitnessClass> {
  constructor() {
    super('/api/classes');
  }

  schedule(booking = false) {
    const page = signal(1);
    const branch = signal('');
    const date = signal('');
    const query = apiQuery(
      '/api/classes',
      () => ({
        page: page(),
        pageSize: 12,
        booking,
        branch: branch(),
        date: date(),
      }),
      { items: [] as FitnessClass[], total: 0, capacity: 0, bookings: 0, branches: [] as string[] },
      ['classes', 'trainers'],
    );
    return { ...query, page, branch, date };
  }
  get(id: string) {
    return this.fetch(id);
  }
  create(input: ClassInput) {
    return this.save(input);
  }
  update(id: string, input: ClassInput) {
    return this.save(input, id);
  }
}
