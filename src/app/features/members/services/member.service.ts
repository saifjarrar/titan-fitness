import { Injectable, signal } from '@angular/core';
import { apiQuery } from '../../../core/services/api-query';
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

  directory() {
    return apiQuery<ApiList<Member>>(
      this.url,
      () => ({
        page: this.page(),
        pageSize: this.pageSize(),
        search: this.search().trim(),
        branch: this.branch(),
        status: this.status(),
      }),
      { items: [], total: 0 },
      ['members', 'check-ins', 'plans'],
    );
  }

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
    return this.http.post<void>(this.url + '/' + encodeURIComponent(id) + '/freezes', input);
  }
}
