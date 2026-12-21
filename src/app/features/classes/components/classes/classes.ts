import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ClassService } from '../../services/class.service';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';

@Component({
  standalone: true,
  selector: 'app-classes',
  imports: [RouterLink, StatusBadge],
  templateUrl: './classes.html',
  styleUrl: './classes.css',
})
export class Classes {
  private readonly schedule = inject(ClassService).data.asReadonly();
  readonly branch = signal('');
  readonly date = signal('');
  readonly branches = computed(() => [
    ...new Set(this.schedule().map((session) => session.branch)),
  ]);
  readonly classes = computed(() =>
    this.schedule().filter(
      (session) =>
        (!this.branch() || session.branch === this.branch()) &&
        (!this.date() || session.date === this.date()),
    ),
  );
  readonly bookings = computed(() =>
    this.classes().reduce((sum, session) => sum + session.enrolled, 0),
  );
  readonly fillRate = computed(() => {
    const capacity = this.classes().reduce((sum, session) => sum + session.capacity, 0);
    return capacity ? Math.round((this.bookings() * 100) / capacity) : 0;
  });
}
