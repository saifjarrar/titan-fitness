import { Paginator } from '../../../../shared/components/paginator/paginator';
import { Component, inject, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { ClassService } from '../../services/class.service';
import { BookingService } from '../../services/booking.service';
@Component({
  standalone: true,
  imports: [Paginator, RouterLink, DatePipe],
  templateUrl: './book-session-member.html',
  styleUrl: './book-session-member.css',
})
export class BookSessionMember {
  readonly booking = inject(BookingService);
  readonly schedule = inject(ClassService).schedule(true);
  readonly classes = computed(() => this.schedule.data().items);
}
