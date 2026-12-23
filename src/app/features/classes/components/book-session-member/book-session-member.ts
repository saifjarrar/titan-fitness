import { Component, inject, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { ClassService } from '../../services/class.service';
import { BookingService } from '../../services/booking.service';
@Component({
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './book-session-member.html',
  styleUrl: './book-session-member.css',
})
export class BookSessionMember {
  private readonly service = inject(ClassService);
  readonly booking = inject(BookingService);
  readonly classes = computed(() =>
    [...this.service.data()].sort(
      (a, b) =>
        Number(!!this.booking.unavailable(a)) - Number(!!this.booking.unavailable(b)) ||
        (a.date + a.startTime).localeCompare(b.date + b.startTime),
    ),
  );
}
