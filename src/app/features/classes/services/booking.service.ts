import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FitnessClass } from '../models/fitness-class.model';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly http = inject(HttpClient);
  unavailable(session: FitnessClass): string {
    if (session.status === 'Completed' || session.status === 'Cancelled') return session.status;
    if (session.enrolled >= session.capacity || session.status === 'Full') return 'Full';
    if (new Date(session.date + 'T' + session.startTime) <= new Date()) return 'Booking closed';
    return '';
  }
  private url(id: string) {
    return '/api/classes/' + encodeURIComponent(id) + '/bookings';
  }
  book(id: string, member: string) {
    return this.http.post<FitnessClass>(this.url(id) + '/' + encodeURIComponent(member), {});
  }
}
