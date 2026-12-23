import { Injectable, signal } from '@angular/core';
import { of } from 'rxjs';
import { updateById } from '../../../shared/utils/collection';
import { FitnessClass } from '../models/fitness-class.model';
import { localDate } from '../../../shared/utils/local-date';
import classesData from '../../../../assets/data/classes.json';

function demoDate(offset: number) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return localDate(date);
}

@Injectable({ providedIn: 'root' })
export class ClassService {
  data = signal<FitnessClass[]>(
    classesData.map(({ dayOffset, ...fitnessClass }) => ({
      ...fitnessClass,
      date: demoDate(dayOffset),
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
    const session = this.data().find((item) => item.id === id);
    if (
      session &&
      changes.capacity !== undefined &&
      (session.status === 'Full' || session.status === 'Upcoming')
    ) {
      const status = changes.capacity <= session.enrolled ? 'Full' : 'Upcoming';
      return updateById(this.data, id, { ...changes, status });
    }
    return updateById(this.data, id, changes);
  }
}
