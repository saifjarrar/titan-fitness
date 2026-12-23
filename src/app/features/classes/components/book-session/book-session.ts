import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { ClassService } from '../../services/class.service';
import { BookingService } from '../../services/booking.service';
import { MemberService } from '../../../members/services/member.service';

@Component({
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './book-session.html',
  styleUrl: './book-session.css',
})
export class BookSession {
  private readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id');
  private readonly service = inject(ClassService);
  private readonly directory = inject(MemberService);
  readonly booking = inject(BookingService);
  readonly session = computed(() => this.service.data().find((c) => c.id === this.id));
  readonly members = computed(() => this.directory.records().filter((m) => m.status === 'Active'));
  readonly selected = signal('');
  readonly message = signal('');
  readonly confirmed = signal(false);
  confirm() {
    const session = this.session();
    if (!session || this.confirmed()) return;
    const error = this.booking.book(session.id, this.selected());
    this.message.set(error);
    this.confirmed.set(!error);
  }
}
