import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { MatDialogRef } from '@angular/material/dialog';
import { MemberService } from '../../services/member.service';
import { PlanService } from '../../../plans/services/plan.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { ValidateFormDirective } from '../../../../shared/directives/validate-form.directive';
import { localDate } from '../../../../shared/utils/local-date';
@Component({
  selector: 'app-add-member-dialog',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, ValidateFormDirective],
  templateUrl: './add-member-dialog.html',
  styleUrl: './add-member-dialog.css',
})
export class AddMemberDialog {
  readonly ref = inject(MatDialogRef<AddMemberDialog>);
  private readonly members = inject(MemberService);
  private readonly planService = inject(PlanService);
  private readonly toast = inject(ToastService);
  readonly name = signal('');
  readonly email = signal('');
  readonly branch = signal('');
  readonly planId = signal('');
  readonly error = signal('');
  readonly plans = computed(() =>
    this.planService
      .records()
      .filter(
        (p) =>
          p.isPublished &&
          (p.accessScope === 'All Branches' || this.branch() === 'Downtown Branch'),
      ),
  );
  save() {
    const plan = this.plans().find((p) => p.id === this.planId());
    if (!plan) return;
    const email = this.email().trim().toLowerCase();
    if (this.members.records().some((m) => m.email.toLowerCase() === email))
      return this.error.set(
        'An existing member uses this email. Search the directory before adding another record.',
      );
    const end = new Date();
    const day = end.getDate();
    end.setMonth(end.getMonth() + plan.durationMonths + 1, 0);
    end.setDate(Math.min(day, end.getDate()));
    this.members
      .create({
        name: this.name().trim(),
        email,
        branch: this.branch(),
        status: 'Active',
        joinedDate: localDate(),
        planName: plan.name,
        planPrice: plan.price,
        planEndDate: localDate(end),
        maxFreezes: plan.maxFreezes,
        guestPassQuota: plan.guestPassQuota,
      })
      .subscribe(() => {
        this.toast.show('Member added successfully.');
        this.ref.close(true);
      });
  }
}
