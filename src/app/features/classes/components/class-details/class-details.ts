import { apiQuery } from '../../../../core/services/api-query';
import { Trainer } from '../../../trainers/models/trainer.model';
import { localDate } from '../../../../shared/utils/local-date';
import { ValidateFormDirective } from '../../../../shared/directives/validate-form.directive';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ClassService, ClassInput } from '../../services/class.service';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  standalone: true,
  selector: 'app-class-details',
  imports: [ValidateFormDirective, FormsModule, RouterLink],
  templateUrl: './class-details.html',
  styleUrl: './class-details.css',
})
export class ClassDetails {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(ClassService);
  private readonly toast = inject(ToastService);

  id = this.route.snapshot.paramMap.get('id');

  isNew = computed(() => !this.id);

  isView = computed(() => !!this.id && !this.route.snapshot.url.some((s) => s.path === 'edit'));

  readonly options = apiQuery<Pick<Trainer, 'id' | 'name' | 'specialty' | 'branch' | 'isActive'>[]>(
    '/api/options/trainers',
    () => ({}),
    [],
  );
  readonly trainers = this.options.data;
  readonly minimumCapacity = signal(1);
  readonly today = localDate();
  name = signal('');
  branch = signal('Downtown Branch');
  trainer = signal('');
  studio = signal('Studio A');
  date = signal(localDate(new Date(Date.now() + 86400000)));
  startTime = signal('09:00');
  capacity = signal(20);
  duration = signal(45);
  description = signal('');

  readonly scheduleError = signal('');
  private originalStart = '';
  readonly hasTrainer = computed(() => this.trainers().some((t) => t.id === this.trainer()));
  constructor() {
    if (this.id) {
      this.service.get(this.id).subscribe((fitnessClass) => {
        if (!fitnessClass) {
          this.toast.show('Class not found.');
          void this.router.navigate(['/classes']);
          return;
        }

        this.name.set(fitnessClass.name);
        this.branch.set(fitnessClass.branch);
        this.trainer.set(fitnessClass.trainerId ?? '');
        this.studio.set(fitnessClass.studio);
        this.date.set(fitnessClass.date);
        this.startTime.set(toTimeInput(fitnessClass.startTime));
        this.originalStart = this.date() + 'T' + this.startTime();
        this.capacity.set(fitnessClass.capacity);
        this.minimumCapacity.set(Math.max(1, fitnessClass.enrolled));
        this.duration.set(fitnessClass.duration);
        this.description.set(fitnessClass.description);
      });
    }
  }

  save() {
    if (this.isView()) return;
    const start = this.date() + 'T' + this.startTime();
    if (start !== this.originalStart && new Date(start) <= new Date()) {
      this.scheduleError.set('Choose a future date and start time.');
      return;
    }
    const fitnessClass: ClassInput = {
      name: this.name().trim(),
      branch: this.branch(),
      trainerId: this.trainer(),
      studio: this.studio().trim(),
      date: this.date(),
      startTime: this.startTime(),
      capacity: this.capacity(),
      duration: this.duration(),
      description: this.description(),
    };

    const saveRequest = this.id
      ? this.service.update(this.id, fitnessClass)
      : this.service.create(fitnessClass);

    saveRequest.subscribe(() => {
      this.toast.show('Class saved.');
      this.router.navigate(['/classes']);
    });
  }
}

function toTimeInput(time: string): string {
  const match = /^(\d{1,2}):(\d{2}) (AM|PM)$/i.exec(time);
  if (!match) return time;
  const hours = (Number(match[1]) % 12) + (match[3].toUpperCase() === 'PM' ? 12 : 0);
  return String(hours).padStart(2, '0') + ':' + match[2];
}
