import { Member } from '../../models/member.model';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { MemberService } from '../../services/member.service';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { FreezeAllowancePipe } from '../../../../shared/pipes/freeze-allowance.pipe';
import { MatDialog } from '@angular/material/dialog';
import { EditMemberDialog } from '../edit-member-dialog/edit-member-dialog';

@Component({
  standalone: true,
  selector: 'app-member-profile',
  imports: [RouterLink, CurrencyPipe, DatePipe, StatusBadge, FreezeAllowancePipe],
  templateUrl: './member-profile.html',
  styleUrl: './member-profile.css',
})
export class MemberProfile {
  private readonly dialog = inject(MatDialog);
  private readonly route = inject(ActivatedRoute);
  private readonly service = inject(MemberService);
  member = signal<Member | null>(null);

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
