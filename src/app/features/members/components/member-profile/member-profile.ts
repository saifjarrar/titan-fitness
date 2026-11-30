import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { MemberService } from '../../services/member.service';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { FreezeAllowancePipe } from '../../../../shared/pipes/freeze-allowance.pipe';
import { MatDialog } from '@angular/material/dialog';
import { EditMemberDialog } from '../../../../shared/components/edit-member-dialog/edit-member-dialog';

@Component({
 standalone:true,selector:'app-member-profile',imports:[RouterLink,CurrencyPipe,DatePipe,StatusBadge,FreezeAllowancePipe],
 templateUrl: './member-profile.html',
  styleUrl: './member-profile.css'
})
export class MemberProfile {
    private dialog = inject(MatDialog);
 private route=inject(ActivatedRoute); private service=inject(MemberService); member=signal<any>(null);
 constructor(){this.service.get(this.route.snapshot.paramMap.get('id')!).subscribe(m=>this.member.set(m))}
editProfile(member: any) {

  const dialogRef = this.dialog.open(
    EditMemberDialog,
    {
      width: '450px',
      data: {
        member: member
      }
    }
  );

  dialogRef.afterClosed().subscribe(result => {

    if (result) {

      this.service
        .get(member.id)
        .subscribe(updatedMember => {
          this.member.set(updatedMember);
        });

    }

  });
}
}
