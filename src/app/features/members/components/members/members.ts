import { PlanService } from '../../../plans/services/plan.service';
import { Icon } from '../../../../shared/components/icon/icon';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';

import { MemberService } from '../../services/member.service';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { Paginator } from '../../../../shared/components/paginator/paginator';
import { FilterDialog } from '../filter-dialog/filter-dialog';
import { HighlightPipe } from '../../../../shared/pipes/highlight.pipe';
import { CheckInService } from '../../../dashboard/services/checkin.service';
import { AddMemberDialog } from '../add-member-dialog/add-member-dialog';

@Component({
  standalone: true,
  selector: 'app-members',

  imports: [Icon, RouterLink, StatusBadge, Paginator, FilterDialog, HighlightPipe],
  templateUrl: './members.html',
  styleUrl: './members.css',
})
export class Members {
  readonly service = inject(MemberService);
  readonly checkins = inject(CheckInService);
  private readonly dialog = inject(MatDialog);
  readonly filterOpen = signal(false);

  private readonly plans = inject(PlanService);
  canFreeze(planName: string) {
    return this.plans.records().some((plan) => plan.name === planName && plan.maxFreezeDays > 0);
  }
  add() {
    this.dialog.open(AddMemberDialog, { width: '540px', ariaLabel: 'Add member' });
  }
}
