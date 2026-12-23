import { Injectable, signal } from '@angular/core';
import { apiQuery } from './api-query';

interface WorkspaceLink {
  label: string;
  detail: string;
  linkPath: string[];
}

@Injectable({ providedIn: 'root' })
export class WorkspaceService {
  readonly query = signal('');
  readonly search = apiQuery<WorkspaceLink[]>(
    '/api/search',
    () => {
      const search = this.query().trim();
      return search ? { search } : null;
    },
    [],
  );
  readonly reminders = apiQuery<WorkspaceLink[]>(
    '/api/reminders',
    () => ({}),
    [],
    ['members', 'classes'],
  );
}
