import { forkJoin } from 'rxjs';
import { CheckInService } from '../../features/dashboard/services/checkin.service';
import { Injectable, computed, inject } from '@angular/core';
import { MemberService } from '../../features/members/services/member.service';
import { TrainerService } from '../../features/trainers/services/trainer.service';
import { ClassService } from '../../features/classes/services/class.service';
import { PlanService } from '../../features/plans/services/plan.service';
@Injectable({ providedIn: 'root' })
export class WorkspaceService {
  private readonly members = inject(MemberService);
  private readonly classes = inject(ClassService);
  private readonly trainers = inject(TrainerService);
  private readonly plans = inject(PlanService);
  private readonly visits = inject(CheckInService);

  load() {
    return forkJoin([
      this.members.load(),
      this.classes.load(),
      this.trainers.load(),
      this.plans.load(),
      this.visits.load(),
    ]);
  }

  readonly reminders = computed(() => [
    ...this.members
      .records()
      .filter((m) => m.status === 'Expired')
      .map((m) => ({ label: m.name, detail: 'Membership expired', link: ['/members', m.id] })),
    ...this.classes
      .data()
      .filter((c) => c.waitlist > 0)
      .map((c) => ({
        label: c.name,
        detail: c.waitlist + ' on the waitlist',
        link: ['/classes', c.id],
      })),
  ]);
  lookup(value: string) {
    const query = value.trim().toLowerCase();
    if (!query) return [];
    const match = (items: readonly { name: string; id: string }[], kind: string, path: string) =>
      items
        .filter((item) => (item.name + ' ' + item.id).toLowerCase().includes(query))
        .map((item) => ({
          label: item.name,
          detail: kind + ' · ' + item.id,
          link: [path, item.id],
        }));
    return [
      ...match(this.members.records(), 'Member', '/members'),
      ...match(this.classes.data(), 'Class', '/classes'),
      ...match(this.trainers.records(), 'Trainer', '/trainers'),
      ...match(this.plans.records(), 'Plan', '/plans'),
    ].slice(0, 7);
  }
}
