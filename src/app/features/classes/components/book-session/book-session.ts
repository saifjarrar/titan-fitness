import { finalize } from 'rxjs';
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
  readonly pending = signal(false);
  constructor() {
    if (this.id) this.booking.load(this.id).subscribe();
  }
  confirm() {
    const session = this.session();
    if (!session || this.confirmed() || this.pending() || !this.selected()) return;
    this.pending.set(true);
    this.booking
      .book(session.id, this.selected())
      .pipe(finalize(() => this.pending.set(false)))
      .subscribe(() => this.confirmed.set(true));
  }
}
