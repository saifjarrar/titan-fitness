import { PlanService } from '../../../plans/services/plan.service';
import { Member } from '../../models/member.model';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { MemberService } from '../../services/member.service';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { CheckInService } from '../../../dashboard/services/checkin.service';
import { MatDialog } from '@angular/material/dialog';
import { EditMemberDialog } from '../edit-member-dialog/edit-member-dialog';

@Component({
  standalone: true,
  selector: 'app-member-profile',
  imports: [RouterLink, CurrencyPipe, DatePipe, StatusBadge],
  templateUrl: './member-profile.html',
  styleUrl: './member-profile.css',
})
export class MemberProfile {
  private readonly dialog = inject(MatDialog);
  private readonly route = inject(ActivatedRoute);
  private readonly service = inject(MemberService);
  readonly plans = inject(PlanService);
  readonly hasFreeze = computed(() =>
    this.plans.records().some((p) => p.name === this.member()?.planName && p.maxFreezeDays > 0),
  );
  member = signal<Member | null>(null);

  private readonly checkins = inject(CheckInService);
  readonly visits = computed(() =>
    this.checkins
      .recent()
      .filter((v) => v.memberId === this.member()?.id)
      .slice(0, 4),
  );
  constructor() {
    this.loadMember(this.route.snapshot.paramMap.get('id')!);
  }

  editProfile(member: Member) {
    this.dialog
      .open(EditMemberDialog, { width: '450px', data: { member } })
      .afterClosed()
      .subscribe((saved) => {
        if (saved) this.loadMember(member.id);
      });
  }

  private loadMember(id: string) {
    this.service.get(id).subscribe((member) => this.member.set(member ?? null));
  }
}
