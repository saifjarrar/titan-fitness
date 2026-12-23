import { Injectable, signal, computed } from '@angular/core';
import { of } from 'rxjs';
import { paginate, updateById } from '../../../shared/utils/collection';
import { Member } from '../models/member.model';
import { ApiList } from '../../../core/models/api-list.model';
import { localDate } from '../../../shared/utils/local-date';
import membersData from '../../../../assets/data/members.json';

function demoEndDate(date: string) {
  const end = new Date(date + 'T12:00:00');
  const year = new Date().getFullYear();
  end.setFullYear(year);
  if (localDate(end) < localDate()) end.setFullYear(year + 1);
  return localDate(end);
}

@Injectable({ providedIn: 'root' })
export class MemberService {
  private data = signal<Member[]>(
    membersData.map((member) => ({
      ...member,
      planEndDate:
        member.status === 'Expired' ? member.planEndDate : demoEndDate(member.planEndDate),
      status: member.status as Member['status'],
    })),
  );

  readonly records = this.data.asReadonly();
  page = signal(1);
  pageSize = signal(5);
  search = signal('');
  branch = signal('');
  status = signal('');

  setSearch(value: string) {
    this.search.set(value);
    this.page.set(1);
  }
  setFilters(branch: string, status: string) {
    this.branch.set(branch);
    this.status.set(status);
    this.page.set(1);
  }

  readonly results = computed<ApiList<Member>>(() => {
    const search = this.search().toLowerCase().trim();
    const filtered = this.data().filter(
      (member) =>
        (!search ||
          member.name.toLowerCase().includes(search) ||
          member.id.toLowerCase().includes(search)) &&
        (!this.branch() || member.branch === this.branch()) &&
        (!this.status() || member.status === this.status()),
    );

    return paginate(filtered, this.page(), this.pageSize());
  });

  list() {
    return of(this.results());
  }

  get(id: string) {
    return of(this.data().find((member) => member.id === id) ?? null);
  }

  private nextId() {
    const numbers = this.data()
      .map((member) => Number(member.id.replace('#TF-', '')))
      .filter(Number.isFinite);
    return '#TF-' + (Math.max(1000, ...numbers) + 1);
  }

  create(member: Partial<Member>) {
    const newMember: Member = {
      id: this.nextId(),
      name: member.name ?? 'New Member',
      branch: member.branch ?? 'Downtown Branch',
      status: member.status ?? 'Active',
      joinedDate: member.joinedDate ?? localDate(),
      email: member.email ?? '',
      phone: member.phone ?? '',
      address: member.address ?? '',
      planName: member.planName ?? '',
      planPrice: member.planPrice ?? 0,
      planEndDate: member.planEndDate ?? '',
      freezesUsed: member.freezesUsed ?? 0,
      maxFreezes: member.maxFreezes ?? 3,
      guestPassesUsed: member.guestPassesUsed ?? 0,
      guestPassQuota: member.guestPassQuota ?? 0,
    };

    this.data.update((items) => [...items, newMember]);
    return of(newMember);
  }

  update(id: string, changes: Partial<Member>) {
    return updateById(this.data, id, changes);
  }
}
