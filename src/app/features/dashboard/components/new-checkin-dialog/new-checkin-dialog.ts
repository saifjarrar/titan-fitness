import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { CheckInService } from '../../services/checkin.service';
import { MemberService } from '../../../members/services/member.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { localDate, localTime } from '../../../../shared/utils/local-date';
import { ValidateFormDirective } from '../../../../shared/directives/validate-form.directive';
@Component({
  selector: 'app-new-checkin-dialog',
  standalone: true,
  imports: [FormsModule, ValidateFormDirective],
  templateUrl: './new-checkin-dialog.html',
  styleUrl: './new-checkin-dialog.css',
})
export class NewCheckinDialog {
  readonly ref = inject(MatDialogRef<NewCheckinDialog>);
  private readonly checkins = inject(CheckInService);
  private readonly members = inject(MemberService);
  private readonly toast = inject(ToastService);
  readonly activeMembers = computed(() =>
    this.members.records().filter((m) => m.status === 'Active'),
  );
  readonly today = localDate();
  readonly memberId = signal('');
  readonly date = signal(this.today);
  readonly time = signal(localTime());
  readonly branch = signal('Downtown Branch');
  readonly notes = signal('');
  readonly error = signal('');
  save() {
    const member = this.activeMembers().find((m) => m.id === this.memberId());
    if (!member) return this.error.set('Select an active member.');
    const date = this.date(),
      time = this.time();
    if (new Date(date + 'T' + time) > new Date())
      return this.error.set('A visit cannot be in the future. Check the date and time.');
    if (
      this.checkins
        .recent()
        .some((v) => v.memberId === member.id && v.date === date && v.time === time)
    )
      return this.error.set('This member already checked in at that time.');
    this.checkins
      .create({
        memberId: member.id,
        memberName: member.name,
        date,
        time,
        branch: this.branch(),
        notes: this.notes().trim(),
      })
      .subscribe(() => {
        this.toast.show(member.name + ' checked in.');
        this.ref.close(true);
      });
  }
}
