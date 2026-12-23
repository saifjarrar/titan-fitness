import { ValidateFormDirective } from '../../../../shared/directives/validate-form.directive';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TrainerService } from '../../services/trainer.service';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  standalone: true,
  selector: 'app-trainer-details',
  imports: [ValidateFormDirective, FormsModule, RouterLink],
  templateUrl: './trainer-details.html',
  styleUrl: './trainer-details.css',
})
export class TrainerDetails {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(TrainerService);
  private readonly toast = inject(ToastService);
  id = this.route.snapshot.paramMap.get('id');
  isNew = computed(() => !this.id);
  isView = computed(() => !!this.id && !this.route.snapshot.url.some((s) => s.path === 'edit'));
  name = signal('');
  specialty = signal('');
  branch = signal('Downtown Branch');
  email = signal('');
  phone = signal('');
  active = signal(true);

  constructor() {
    if (!this.id) return;
    this.service.get(this.id).subscribe((trainer) => {
      if (!trainer) {
        this.toast.show('Trainer not found.');
        void this.router.navigate(['/trainers']);
        return;
      }
      this.name.set(trainer.name);
      this.specialty.set(trainer.specialty);
      this.branch.set(trainer.branch);
      this.email.set(trainer.email);
      this.phone.set(trainer.phone);
      this.active.set(trainer.isActive);
    });
  }

  readonly duplicate = signal(false);
  save() {
    const email = this.email().trim().toLowerCase();
    if (
      this.service
        .records()
        .some((record) => record.id !== this.id && record.email.toLowerCase() === email)
    ) {
      this.duplicate.set(true);
      return;
    }
    if (this.isView()) return;
    const trainer = {
      name: this.name().trim(),
      specialty: this.specialty().trim(),
      branch: this.branch(),
      email,
      phone: this.phone(),
      isActive: this.active(),
    };
    const saveRequest = this.id
      ? this.service.update(this.id, trainer)
      : this.service.create(trainer);
    saveRequest.subscribe(() => {
      this.toast.show('Trainer saved.');
      this.router.navigate(this.id ? ['/trainers', this.id] : ['/trainers']);
    });
  }
}
