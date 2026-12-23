import { Paginator } from '../../../../shared/components/paginator/paginator';
import { ApiList } from '../../../../core/models/api-list.model';
import { apiQuery } from '../../../../core/services/api-query';
import { FitnessClass } from '../../../classes/models/fitness-class.model';
import { CheckIn } from '../../models/check-in.model';
import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Icon } from '../../../../shared/components/icon/icon';
import { curve } from '../../models/attendance';

interface Overview {
  today: string;
  members: number;
  active: number;
  expired: number;
  frozen: number;
  expiring: number;
  checkIns: number;
  classCount: number;
  bookings: number;
  openSpots: number;
  occupancy: number | null;
  sessions: FitnessClass[];
  attendance: { date: string; count: number; prior: number }[];
  recent: ApiList<{ visit: CheckIn; planName: string | null }>;
}

@Component({
  standalone: true,
  selector: 'app-dashboard',
  imports: [Paginator, RouterLink, DatePipe, Icon],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private readonly dialog = inject(MatDialog);
  readonly days = signal(7);
  readonly expanded = signal(false);
  readonly visitPage = signal(1);
  readonly older = apiQuery<Overview['recent'] | null>(
    '/api/dashboard/visits',
    () => (this.expanded() && this.visitPage() > 1 ? { page: this.visitPage() } : null),
    null,
    ['members', 'check-ins', 'plans'],
  );
  readonly recent = computed(() =>
    this.visitPage() === 1 ? this.overview.data()?.recent : this.older.data(),
  );
  readonly hover = signal<number | null>(null);
  readonly overview = apiQuery<Overview | null>(
    '/api/dashboard',
    () => ({ days: this.days() }),
    null,
    ['members', 'check-ins', 'classes', 'plans', 'trainers'],
  );
  readonly stats = computed(() => {
    const data = this.overview.data();
    if (!data) return [];
    return [
      {
        icon: 'checkin',
        title: 'Check-ins today',
        value: data.checkIns,
        caption: 'Across all branches',
      },
      {
        icon: 'members',
        title: 'Active members',
        value: data.active,
        caption:
          data.members + ' total · ' + data.frozen + ' frozen · ' + data.expired + ' expired',
      },
      {
        icon: 'classes',
        title: 'Classes today',
        value: data.classCount,
        caption: data.bookings + ' bookings',
      },
      {
        icon: 'activity',
        title: 'Class occupancy',
        value: data.occupancy === null ? '—' : data.occupancy + '%',
        caption: data.openSpots + ' open spots',
      },
    ] as const;
  });
  readonly chart = computed(() => {
    const data = this.overview.data()?.attendance ?? [];
    const limit = Math.ceil(Math.max(...data.flatMap((d) => [d.count, d.prior])) / 4) * 4 || 4;
    return {
      data,
      limit,
      ticks: [4, 3, 2, 1, 0].map((i) => (i * limit) / 4),
      current: curve(
        data.map((d) => d.count),
        limit,
      ),
      previous: curve(
        data.map((d) => d.prior),
        limit,
      ),
    };
  });
  async addMember() {
    const { AddMemberDialog } =
      await import('../../../members/components/add-member-dialog/add-member-dialog');
    this.dialog.open(AddMemberDialog, { width: '540px', ariaLabel: 'Add member' });
  }
}
