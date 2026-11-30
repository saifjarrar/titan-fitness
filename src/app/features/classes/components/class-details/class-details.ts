import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ClassService } from '../../services/class.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { FitnessClass } from '../../models/fitness-class.model';

@Component({
  standalone: true,
  selector: 'app-class-details',
  imports: [FormsModule, RouterLink],

  templateUrl: './class-details.html',
  styleUrl: './class-details.css'
})
export class ClassDetails {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(ClassService);
  private toast = inject(ToastService);

  id = this.route.snapshot.paramMap.get('id');

  isNew = computed(() => !this.id);

  isView = computed(() =>
    !!this.id &&
    !this.route.snapshot.url.some(s => s.path === 'edit')
  );

  name = signal('');
  branch = signal('Downtown Branch');
  trainer = signal('');
  studio = signal('Studio A');
  date = signal(new Date().toISOString().slice(0, 10));
  startTime = signal('09:00');
  capacity = signal(20);
  duration = signal(45);
  description = signal('');

  constructor() {

    if (this.id) {

      this.service.get(this.id).subscribe(c => {

        this.name.set(c.name);
        this.branch.set(c.branch);
        this.trainer.set(c.trainer);
        this.studio.set(c.studio);
        this.date.set(c.date);
        this.startTime.set(c.startTime);
        this.capacity.set(c.capacity);
        this.duration.set(c.duration);
        this.description.set(c.description);

      });

    }

  }

  save() {

    const c: Partial<FitnessClass> = {
      name: this.name(),
      branch: this.branch(),
      trainer: this.trainer(),
      studio: this.studio(),
      date: this.date(),
      startTime: this.startTime(),
      capacity: this.capacity(),
      duration: this.duration(),
      description: this.description(),
      status: 'Upcoming',
      enrolled: 0,
      waitlist: 0
    };

    const req = this.id
      ? this.service.update(this.id, c)
      : this.service.create(c);

    req.subscribe(() => {

      this.toast.show('Class saved.');
      this.router.navigate(['/classes']);

    });

  }

}