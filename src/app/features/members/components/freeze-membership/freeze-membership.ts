import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';

import { MemberService } from '../../services/member.service';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  standalone: true,
  selector: 'app-freeze-membership',
  imports: [RouterLink, FormsModule, DatePipe],

  templateUrl: './freeze-membership.html',
  styleUrl: './freeze-membership.css'
})

export class FreezeMembership {

  private route = inject(ActivatedRoute);

  private router = inject(Router);

  private service = inject(MemberService);

  private toast = inject(ToastService);


  member = signal<any>(null);

  startDate = signal(
    new Date().toISOString().slice(0, 10)
  );

  duration = signal(1);

  reason = signal('Extended Travel');

  notes = signal('');


  newEndDate = computed(() => {

    const m = this.member();

    if (!m) {
      return new Date();
    }

    const d = new Date(m.planEndDate);

    d.setMonth(
      d.getMonth() + this.duration()
    );

    return d;

  });


  constructor() {

    this.service
      .get(this.route.snapshot.paramMap.get('id')!)
      .subscribe(m => {

        this.member.set(m);

      });

  }


  confirm(id: string) {

    this.service.update(id, {

      status: 'Frozen',

      planEndDate: this.newEndDate()
        .toISOString()
        .slice(0, 10)

    }).subscribe(() => {

      this.toast.show(
        'Membership freeze confirmed.'
      );

      this.router.navigate([
        '/members',
        id
      ]);

    });

  }

}