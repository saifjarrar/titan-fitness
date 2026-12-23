import { of } from 'rxjs';
import { updateById } from '../../../shared/utils/collection';
import { Injectable, computed, inject } from '@angular/core';
import { ApiCollection } from '../../../core/services/api-collection';
import { FitnessClass } from '../models/fitness-class.model';
import { TrainerService } from '../../trainers/services/trainer.service';

@Injectable({ providedIn: 'root' })
export class ClassService extends ApiCollection<FitnessClass> {
  private readonly trainers = inject(TrainerService);
  constructor() {
    super('/api/classes');
  }

  readonly data = computed(() => {
    const names = new Map(this.trainers.records().map((t) => [t.id, t.name]));
    return this.records().map((session) => ({
      ...session,
      trainer: names.get(session.trainerId ?? '') ?? session.trainer,
    }));
  });
  get(id: string) {
    return of(this.items().find((fitnessClass) => fitnessClass.id === id) ?? null);
  }

  create(fitnessClass: Partial<FitnessClass>) {
    const newClass: FitnessClass = {
      id: `c${Date.now()}`,
      name: fitnessClass.name ?? 'New Class',
      branch: fitnessClass.branch ?? 'Downtown Branch',
      trainerId: fitnessClass.trainerId ?? null,
      trainer: fitnessClass.trainer ?? '',
      studio: fitnessClass.studio ?? '',
      date: fitnessClass.date ?? '',
      startTime: fitnessClass.startTime ?? '',
      capacity: fitnessClass.capacity ?? 20,
      duration: fitnessClass.duration ?? 60,
      status: fitnessClass.status ?? 'Upcoming',
      description: fitnessClass.description ?? '',
      enrolled: fitnessClass.enrolled ?? 0,
      waitlist: fitnessClass.waitlist ?? 0,
    };

    this.items.update((items) => [...items, newClass]);
    return of(newClass);
  }

  update(id: string, changes: Partial<FitnessClass>) {
    const session = this.items().find((item) => item.id === id);
    if (
      session &&
      changes.capacity !== undefined &&
      (session.status === 'Full' || session.status === 'Upcoming')
    ) {
      const status = changes.capacity <= session.enrolled ? 'Full' : 'Upcoming';
      return updateById(this.items, id, { ...changes, status });
    }
    return updateById(this.items, id, changes);
  }
  acceptBooking(session: FitnessClass) {
    this.remember(session);
  }
}
