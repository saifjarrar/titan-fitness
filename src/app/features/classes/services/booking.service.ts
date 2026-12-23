import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap, catchError, of } from 'rxjs';
import { FitnessClass } from '../models/fitness-class.model';
import { ClassService } from './class.service';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly classes = inject(ClassService);
  private readonly http = inject(HttpClient);
  private readonly booked = signal<Record<string, string[]>>({});
  unavailable(session: FitnessClass): string {
    if (session.status === 'Completed' || session.status === 'Cancelled') return session.status;
    if (session.enrolled >= session.capacity || session.status === 'Full') return 'Full';
    if (new Date(session.date + 'T' + session.startTime) <= new Date()) return 'Booking closed';
    return '';
  }
  hasBooking(id: string, member: string) {
    return this.booked()[id]?.includes(member) ?? false;
  }
  private url(id: string) {
    return '/api/classes/' + encodeURIComponent(id) + '/bookings';
  }
  load(id: string) {
    return this.http.get<string[]>(this.url(id)).pipe(
      tap((members) => this.booked.update((old) => ({ ...old, [id]: members }))),
      catchError(() => of([] as string[])),
    );
  }
  book(id: string, member: string) {
    return this.http.post<FitnessClass>(this.url(id) + '/' + encodeURIComponent(member), {}).pipe(
      tap((session) => {
        this.classes.acceptBooking(session);
        this.booked.update((old) => ({ ...old, [id]: [...(old[id] ?? []), member] }));
      }),
    );
  }
}
