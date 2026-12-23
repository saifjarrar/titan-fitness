import { Injectable, inject, signal } from '@angular/core';
import { ClassService } from './class.service';
import { MemberService } from '../../members/services/member.service';
import { FitnessClass } from '../models/fitness-class.model';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly classes = inject(ClassService);
  private readonly members = inject(MemberService);
  private readonly bookings = signal<ReadonlySet<string>>(new Set());
  unavailable(session: FitnessClass): string {
    if (session.status === 'Cancelled' || session.status === 'Completed') return session.status;
    if (session.enrolled >= session.capacity || session.status === 'Full') return 'Full';
    if (new Date(session.date + 'T' + session.startTime) <= new Date()) return 'Booking closed';
    return '';
  }
  hasBooking(classId: string, memberId: string) {
    return this.bookings().has(classId + '|' + memberId);
  }
  book(classId: string, memberId: string): string {
    const session = this.classes.data().find((c) => c.id === classId);
    if (!session) return 'This class is no longer available.';
    if (!this.members.records().some((m) => m.id === memberId && m.status === 'Active'))
      return 'Choose an active member.';
    if (this.hasBooking(classId, memberId)) return 'This member is already booked.';
    const reason = this.unavailable(session);
    if (reason) return reason;
    const enrolled = session.enrolled + 1;
    this.classes
      .update(classId, {
        enrolled,
        status: enrolled === session.capacity ? 'Full' : session.status,
      })
      .subscribe();
    this.bookings.update((items) => new Set(items).add(classId + '|' + memberId));
    return '';
  }
}
