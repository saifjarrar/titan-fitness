import { ValidateFormDirective } from '../../../../shared/directives/validate-form.directive';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { FormsModule } from '@angular/forms';
import { PlanService } from '../../services/plan.service';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  standalone: true,
  selector: 'app-plan-details',
  imports: [ValidateFormDirective, FormsModule, RouterLink],
  templateUrl: './plan-details.html',
  styleUrl: './plan-details.css',
})
export class PlanDetails {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(PlanService);
  private readonly toast = inject(ToastService);
  id = this.route.snapshot.paramMap.get('id');
  isNew = computed(() => !this.id);
  isView = computed(() => !!this.id && !this.route.snapshot.url.some((s) => s.path === 'edit'));
  name = signal('');
  price = signal(0);
  duration = signal(1);
  published = signal(true);
  maxFreezeDays = signal(30);
  maxFreezes = signal(2);
  guestPassQuota = signal(5);
  access = signal('All Branches');

  constructor() {
    if (!this.id) return;
    this.service.get(this.id).subscribe((plan) => {
      if (!plan) {
        this.toast.show('Plan not found.');
        void this.router.navigate(['/plans']);
        return;
      }
      this.name.set(plan.name);
      this.price.set(plan.price);
      this.duration.set(plan.durationMonths);
      this.published.set(plan.isPublished);
      this.maxFreezeDays.set(plan.maxFreezeDays);
      this.maxFreezes.set(plan.maxFreezes);
      this.guestPassQuota.set(plan.guestPassQuota);
      this.access.set(plan.accessScope);
    });
  }

  save() {
    if (this.isView()) return;
    const plan = {
      name: this.name().trim(),
      price: this.price(),
      durationMonths: this.duration(),
      isPublished: this.published(),
      maxFreezeDays: this.maxFreezeDays(),
      maxFreezes: this.maxFreezes(),
      guestPassQuota: this.guestPassQuota(),
      accessScope: this.access(),
    };
    const saveRequest = this.id ? this.service.update(this.id, plan) : this.service.create(plan);
    saveRequest.subscribe(() => {
      this.toast.show('Plan saved.');
      this.router.navigate(this.id ? ['/plans', this.id] : ['/plans']);
    });
  }
}
