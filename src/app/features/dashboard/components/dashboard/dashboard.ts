import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Icon } from '../../../../shared/components/icon/icon';
import { CheckInService } from '../../services/checkin.service';
import { ClassService } from '../../../classes/services/class.service';
import { MemberService } from '../../../members/services/member.service';
import { attendance, curve } from '../../models/attendance';
import { localDate } from '../../../../shared/utils/local-date';
@Component({
  standalone: true,
  selector: 'app-dashboard',
  imports: [RouterLink, DatePipe, Icon],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private readonly dialog = inject(MatDialog);
  readonly checkins = inject(CheckInService);
  readonly members = inject(MemberService).records;
  readonly schedule = inject(ClassService).data.asReadonly();
  readonly today = localDate();
  readonly days = signal(7);
  readonly expanded = signal(false);
  readonly hover = signal<number | null>(null);
  readonly sessions = computed(() =>
    this.schedule()
      .filter((c) => c.date === this.today && c.status !== 'Cancelled')
      .sort((a, b) => a.startTime.localeCompare(b.startTime)),
  );
  readonly stats = computed(() => {
    const capacity = this.sessions().reduce((sum, c) => sum + c.capacity, 0);
    const booked = this.sessions().reduce((sum, c) => sum + c.enrolled, 0);
    const active = this.members().filter((m) => m.status === 'Active').length;
    return [
      {
        icon: 'checkin',
        title: 'Check-ins today',
        value: this.checkins.todayCount(),
        caption: 'Across all branches',
      },
      {
        icon: 'members',
        title: 'Active members',
        value: active,
        caption: 'Of ' + this.members().length + ' registered members',
      },
      {
        icon: 'classes',
        title: 'Classes today',
        value: this.sessions().length,
        caption: booked + ' bookings',
      },
      {
        icon: 'activity',
        title: 'Class occupancy',
        value: capacity ? Math.round((booked * 100) / capacity) + '%' : '—',
        caption: capacity - booked + ' open spots',
      },
    ] as const;
  });
  readonly chart = computed(() => {
    const data = attendance(this.days(), this.checkins.recent());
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
  membership(id: string) {
    return this.members().find((member) => member.id === id)?.planName || '—';
  }
  async addMember() {
    const { AddMemberDialog } =
      await import('../../../members/components/add-member-dialog/add-member-dialog');
    this.dialog.open(AddMemberDialog, { width: '540px', ariaLabel: 'Add member' });
  }
}
