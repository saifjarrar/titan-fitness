import { Injectable, signal } from '@angular/core';
import { of } from 'rxjs';
import { updateById } from '../../../shared/utils/collection';
import { FitnessClass } from '../models/fitness-class.model';
import classesData from '../../../../assets/data/classes.json';

@Injectable({ providedIn: 'root' })
export class ClassService {
  data = signal<FitnessClass[]>(
    classesData.map((fitnessClass) => ({
      ...fitnessClass,
      status: fitnessClass.status as FitnessClass['status'],
    })),
  );

  list() {
    return of(this.data());
  }

  get(id: string) {
    return of(this.data().find((fitnessClass) => fitnessClass.id === id) ?? null);
  }

  create(fitnessClass: Partial<FitnessClass>) {
    const newClass: FitnessClass = {
      id: `c${Date.now()}`,
      name: fitnessClass.name ?? 'New Class',
      branch: fitnessClass.branch ?? 'Downtown Branch',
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

    this.data.update((items) => [...items, newClass]);
    return of(newClass);
  }

  update(id: string, changes: Partial<FitnessClass>) {
    return updateById(this.data, id, changes);
  }
}
