import { Injectable, signal, computed } from '@angular/core';
import { of } from 'rxjs';
import { CheckIn } from '../models/check-in.model';
import { localDate, localTime } from '../../../shared/utils/local-date';
import checkinsData from '../../../../assets/data/checkins.json';

@Injectable({ providedIn: 'root' })
export class CheckInService {
  private readonly data = signal<CheckIn[]>(
    checkinsData.map(({ minutesAgo, ...visit }) => {
      const time = new Date(Date.now() - minutesAgo * 60000);
      return { ...visit, date: localDate(time), time: localTime(time) };
    }),
  );
  readonly recent = computed(() =>
    [...this.data()].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)),
  );
  readonly todayCount = computed(() => this.recent().filter((v) => v.date === localDate()).length);
  list() {
    return of(this.data());
  }
  lastVisit(id: string) {
    const visit = this.recent().find((v) => v.memberId === id);
    return visit ? (visit.date === localDate() ? 'Today' : visit.date) + ', ' + visit.time : '—';
  }
  create(input: Omit<CheckIn, 'id'>) {
    const visit = { ...input, id: 'ci' + Date.now() };
    this.data.update((items) => [visit, ...items]);
    return of(visit);
  }
}
