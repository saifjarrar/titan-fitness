import { Member } from '../../models/member.model';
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
  styleUrl: './freeze-membership.css',
})
export class FreezeMembership {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly service = inject(MemberService);
  private readonly toast = inject(ToastService);

  member = signal<Member | null>(null);
  startDate = signal(new Date().toISOString().slice(0, 10));

  duration = signal(1);
  reason = signal('Extended Travel');

  notes = signal('');

  newEndDate = computed(() => {
    const member = this.member();

    if (!member?.planEndDate) {
      return null;
    }

    const endDate = new Date(member.planEndDate);
    if (Number.isNaN(endDate.getTime())) return null;

    endDate.setUTCMonth(endDate.getUTCMonth() + this.duration());

    return endDate;
  });

  constructor() {
    this.service.get(this.route.snapshot.paramMap.get('id')!).subscribe((m) => {
      this.member.set(m);
    });
  }

  confirm(id: string) {
    const endDate = this.newEndDate();
    if (!endDate) return;
    this.service
      .update(id, {
        status: 'Frozen',
        planEndDate: endDate.toISOString().slice(0, 10),
      })
      .subscribe(() => {
        this.toast.show('Membership freeze confirmed.');

        this.router.navigate(['/members', id]);
      });
  }
}
