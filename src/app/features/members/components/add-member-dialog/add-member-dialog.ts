import { apiQuery } from '../../../../core/services/api-query';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { MatDialogRef } from '@angular/material/dialog';
import { MemberService } from '../../services/member.service';
import { Plan } from '../../../plans/models/plan.model';
import { ToastService } from '../../../../shared/services/toast.service';
import { ValidateFormDirective } from '../../../../shared/directives/validate-form.directive';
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
  readonly options = apiQuery<
    Pick<Plan, 'id' | 'name' | 'price' | 'durationMonths' | 'accessScope'>[]
  >('/api/options/plans', () => ({}), []);
  private readonly toast = inject(ToastService);
  readonly name = signal('');
  readonly email = signal('');
  readonly branch = signal('');
  readonly planId = signal('');
  readonly error = signal('');
  readonly plans = computed(() =>
    this.options
      .data()
      .filter((p) => p.accessScope === 'All Branches' || this.branch() === 'Downtown Branch'),
  );
  save() {
    const plan = this.plans().find((p) => p.id === this.planId());
    if (!plan) return;
    const email = this.email().trim().toLowerCase();
    this.members
      .create({
        name: this.name().trim(),
        email,
        branch: this.branch(),
        planId: plan.id,
      })
      .subscribe(() => {
        this.toast.show('Member added successfully.');
        this.ref.close(true);
      });
  }
}
