import { Injectable, computed, inject } from '@angular/core';
import { CheckIn } from '../models/check-in.model';
import { localDate } from '../../../shared/utils/local-date';
import { ApiCollection } from '../../../core/services/api-collection';

import { MemberService } from '../../members/services/member.service';

@Injectable({ providedIn: 'root' })
export class CheckInService extends ApiCollection<CheckIn> {
  private readonly members = inject(MemberService);
  constructor() {
    super('/api/check-ins');
  }
  readonly recent = computed(() => {
    const names = new Map(this.members.records().map((m) => [m.id, m.name]));
    return this.records()
      .map((v) => ({ ...v, memberName: names.get(v.memberId) ?? v.memberName }))
      .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  });
  readonly todayCount = computed(() => this.recent().filter((v) => v.date === localDate()).length);
  lastVisit(id: string) {
    const visit = this.recent().find((v) => v.memberId === id);
    return visit ? (visit.date === localDate() ? 'Today' : visit.date) + ', ' + visit.time : '—';
  }
  create(input: Omit<CheckIn, 'id' | 'memberName'>) {
    return this.save(input);
  }
}
