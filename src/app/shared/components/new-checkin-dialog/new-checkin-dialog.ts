import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  MatDialogModule,
  MatDialogRef
} from '@angular/material/dialog';

import { MemberService } from '../../../features/members/member.service';
import { CheckInService } from '../../../features/dashboard/checkin.service';
import { AutofocusDirective } from '../../directives/autofocus.directive';
import { ToastService } from '../../services/toast.service';

@Component({

  selector: 'app-new-checkin-dialog',

  standalone: true,

  imports: [
    FormsModule,
    AutofocusDirective,
    MatDialogModule
  ],

  templateUrl: './new-checkin-dialog.html',

  styleUrl: './new-checkin-dialog.css'

})

export class NewCheckinDialog {

  // removed private because template uses ref
  ref = inject(MatDialogRef<NewCheckinDialog>);

  private checkins = inject(CheckInService);

  private toast = inject(ToastService);

  memberName = signal('');

  date = signal(
    new Date().toISOString().slice(0, 10)
  );

  time = signal('09:00');

  notes = signal('');

  save() {

    this.checkins.create({

      memberId: '',

      memberName: this.memberName(),

      date: this.date(),

      time: this.time(),

      branch: 'Downtown Branch',

      notes: this.notes()

    }).subscribe(() => {

      this.toast.show(
        'Check-in added successfully.'
      );

      this.ref.close(true);

    });

  }

}