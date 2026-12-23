import { Paginator } from '../../../../shared/components/paginator/paginator';
import { DatePipe } from '@angular/common';
import { Icon } from '../../../../shared/components/icon/icon';
import { BookingService } from '../../services/booking.service';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ClassService } from '../../services/class.service';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';

@Component({
  standalone: true,
  selector: 'app-classes',
  imports: [Paginator, DatePipe, Icon, RouterLink, StatusBadge],
  templateUrl: './classes.html',
  styleUrl: './classes.css',
})
export class Classes {
  readonly booking = inject(BookingService);
  readonly schedule = inject(ClassService).schedule();
  readonly classes = computed(() => this.schedule.data().items);
  readonly branch = this.schedule.branch;
  readonly date = this.schedule.date;
  readonly fillRate = computed(() => {
    const { capacity, bookings } = this.schedule.data();
    return capacity ? Math.round((bookings * 100) / capacity) : 0;
  });
}
