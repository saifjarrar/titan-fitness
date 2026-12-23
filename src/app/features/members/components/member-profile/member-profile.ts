import { apiQuery } from '../../../../core/services/api-query';
import { Member } from '../../models/member.model';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { CheckIn } from '../../../dashboard/models/check-in.model';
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
  private readonly params = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });
  readonly record = apiQuery<Member | null>(
    () => '/api/members/' + encodeURIComponent(this.params().get('id') ?? ''),
    () => ({}),
    null,
    ['members'],
  );
  readonly member = this.record.data;

  readonly history = apiQuery<CheckIn[]>(
    '/api/check-ins',
    () => {
      const member = this.member();
      return member ? { memberId: member.id, pageSize: 4 } : null;
    },
    [],
    ['check-ins'],
  );
  readonly visits = this.history.data;
  editProfile(member: Member) {
    this.dialog.open(EditMemberDialog, { width: '450px', data: { member } });
  }
}
