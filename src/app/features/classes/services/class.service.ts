import { Injectable, computed, inject } from '@angular/core';
import { ApiCollection } from '../../../core/services/api-collection';
import { FitnessClass } from '../models/fitness-class.model';
import { TrainerService } from '../../trainers/services/trainer.service';
export type ClassInput = Omit<
  FitnessClass,
  'id' | 'enrolled' | 'trainer' | 'status' | 'waitlist' | 'trainerId'
> & { trainerId: string };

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
    return this.fetch(id);
  }
  create(input: ClassInput) {
    return this.save(input);
  }
  update(id: string, input: ClassInput) {
    return this.save(input, id);
  }
  acceptBooking(session: FitnessClass) {
    this.remember(session);
  }
}
