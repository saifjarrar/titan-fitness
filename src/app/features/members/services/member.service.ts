import { Injectable, signal, computed } from '@angular/core';
import { switchMap } from 'rxjs';
import { paginate } from '../../../shared/utils/collection';
import { Member } from '../models/member.model';
import { ApiList } from '../../../core/models/api-list.model';
import { ApiCollection } from '../../../core/services/api-collection';

@Injectable({ providedIn: 'root' })
export class MemberService extends ApiCollection<Member> {
  constructor() {
    super('/api/members');
  }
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
    const filtered = this.records().filter(
      (member) =>
        (!search ||
          member.name.toLowerCase().includes(search) ||
          member.id.toLowerCase().includes(search)) &&
        (!this.branch() || member.branch === this.branch()) &&
        (!this.status() || member.status === this.status()),
    );

    return paginate(filtered, this.page(), this.pageSize());
  });

  get(id: string) {
    return this.fetch(id);
  }
  create(input: Pick<Member, 'name' | 'branch' | 'email'> & { planId: string }) {
    return this.save(input);
  }
  update(id: string, input: Pick<Member, 'name' | 'branch' | 'email' | 'address' | 'phone'>) {
    return this.save(input, id);
  }
  freeze(id: string, input: NonNullable<Member['freeze']>) {
    return this.http
      .post<void>(this.url + '/' + encodeURIComponent(id) + '/freezes', input)
      .pipe(switchMap(() => this.get(id)));
  }
}
