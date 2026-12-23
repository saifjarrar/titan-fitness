import { ValidateFormDirective } from '../../../../shared/directives/validate-form.directive';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

import { MemberService } from '../../services/member.service';
import { Member } from '../../models/member.model';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'app-edit-member-dialog',
  standalone: true,
  imports: [ValidateFormDirective, FormsModule, MatDialogModule],
  templateUrl: './edit-member-dialog.html',
  styleUrl: './edit-member-dialog.css',
})
export class EditMemberDialog {
  ref = inject(MatDialogRef<EditMemberDialog>);
  private readonly members = inject(MemberService);
  private readonly toast = inject(ToastService);
  private data = inject<{ member: Member }>(MAT_DIALOG_DATA);

  name = signal(this.data.member.name);
  email = signal(this.data.member.email);
  phone = signal(this.data.member.phone);
  address = signal(this.data.member.address);
  branch = signal(this.data.member.branch);
  status = signal<Member['status']>(this.data.member.status);

  readonly duplicate = signal(false);
  save() {
    const email = this.email().trim().toLowerCase();
    if (
      this.members
        .records()
        .some((record) => record.id !== this.data.member.id && record.email.toLowerCase() === email)
    ) {
      this.duplicate.set(true);
      return;
    }
    this.members
      .update(this.data.member.id, {
        name: this.name().trim(),
        email,
        phone: this.phone(),
        address: this.address(),
        branch: this.branch(),
        status: this.status(),
      })
      .subscribe(() => {
        this.toast.show('Profile updated successfully.');
        this.ref.close(true);
      });
  }
}
