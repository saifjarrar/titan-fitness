import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MemberService } from '../../services/member.service';
import { PlanService } from '../../../plans/services/plan.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { ValidateFormDirective } from '../../../../shared/directives/validate-form.directive';
import { localDate } from '../../../../shared/utils/local-date';
@Component({
  standalone: true,
  selector: 'app-freeze-membership',
  imports: [RouterLink, FormsModule, DatePipe, ValidateFormDirective],
  templateUrl: './freeze-membership.html',
  styleUrl: './freeze-membership.css',
})
export class FreezeMembership {
  private readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id');
  private readonly router = inject(Router);
  private readonly service = inject(MemberService);
  private readonly plans = inject(PlanService);
  private readonly toast = inject(ToastService);
  readonly member = computed(() => this.service.records().find((m) => m.id === this.id));
  readonly today = localDate();
  readonly startDate = signal(this.today);
  readonly days = signal<number | null>(null);
  readonly reason = signal('');
  readonly notes = signal('');
  readonly limit = computed(
    () => this.plans.records().find((p) => p.name === this.member()?.planName)?.maxFreezeDays ?? 0,
  );
  readonly eligible = computed(() => {
    const member = this.member();
    return (
      member?.status === 'Active' &&
      !member.freeze &&
      member.planEndDate >= this.today &&
      member.freezesUsed < member.maxFreezes &&
      this.limit() > 0
    );
  });
  readonly newEndDate = computed(() => {
    const days = this.days(),
      member = this.member();
    if (!member || !days || !Number.isInteger(days) || days < 1 || days > this.limit()) return null;
    const date = new Date(member.planEndDate + 'T12:00:00');
    date.setDate(date.getDate() + days);
    return localDate(date);
  });
  confirm() {
    const member = this.member(),
      end = this.newEndDate();
    const startDate = this.startDate();
    if (
      !member ||
      !end ||
      !this.eligible() ||
      !this.reason() ||
      !startDate ||
      startDate < this.today ||
      startDate > member.planEndDate
    )
      return;
    this.service
      .update(member.id, {
        status: startDate === this.today ? 'Frozen' : 'Active',
        freezesUsed: member.freezesUsed + 1,
        planEndDate: end,
        freeze: {
          startDate,
          days: this.days()!,
          reason: this.reason(),
          notes: this.notes().trim(),
        },
      })
      .subscribe(() => {
        this.toast.show('Freeze saved for ' + member.name + '.');
        void this.router.navigate(['/members', member.id]);
      });
  }
}
