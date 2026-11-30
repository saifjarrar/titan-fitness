import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  MatDialogModule,
  MatDialogRef
} from '@angular/material/dialog';

import { MemberService } from '../../../features/members/member.service';
import { Member } from '../../../models/models';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-add-member-dialog',
  standalone: true,
  imports: [
    FormsModule,
    MatDialogModule
  ],

  templateUrl: './add-member-dialog.html',

  styleUrl: './add-member-dialog.css'
})

export class AddMemberDialog {

  ref = inject(MatDialogRef<AddMemberDialog>);

  private members = inject(MemberService);

  private toast = inject(ToastService);

  name = signal('');

  branch = signal('');

  status = signal<Member['status'] | ''>('');

  save() {

    if (!this.name() || !this.branch() || !this.status()) {
      return;
    }

    this.members.create({

      name: this.name(),

      branch: this.branch(),

      status: this.status() as Member['status']

    }).subscribe(() => {

      this.toast.show(
        'Member added successfully.'
      );

      this.ref.close(true);

    });
  }
}