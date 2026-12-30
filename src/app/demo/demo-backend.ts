import { HttpBackend, HttpErrorResponse, HttpRequest, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { defer, of } from 'rxjs';
import { Trainer } from '../features/trainers/models/trainer.model';
import { Plan } from '../features/plans/models/plan.model';
import { Member } from '../features/members/models/member.model';
import { CheckIn } from '../features/dashboard/models/check-in.model';
import { ClassInput } from '../features/classes/services/class.service';
import { localDate } from '../shared/utils/local-date';
import { readDemo } from './demo-queries';
import { day, newMember, sampleGym } from './sample-gym';

function reject(detail: string, status = 400): never {
  throw new HttpErrorResponse({ status, error: { detail } });
}

// This backend has no network delegate. Unsupported requests must stay local too.
@Injectable()
export class DemoBackend implements HttpBackend {
  private readonly gym = sampleGym();

  handle(request: HttpRequest<unknown>) {
    return defer(() => {
      if (!request.url.startsWith('/api/')) reject('Unavailable in the demo.', 404);
      const path = request.url.slice(5);
      const data = request.method === 'GET'
        ? readDemo(this.gym, path, request.params)
        : this.write(path, request);
      if (data === undefined) reject('Record not found.', 404);
      return of(new HttpResponse({ body: structuredClone(data) }));
    });
  }

  private write(path: string, request: HttpRequest<unknown>) {
    const [area, id, action, memberId] = path.split('/');
    const body = structuredClone(request.body);
    if (request.method === 'POST') {
      if (area === 'classes' && action === 'bookings') return this.book(id, memberId);
      if (area === 'members' && action === 'freezes') {
        return this.freeze(id, body as NonNullable<Member['freeze']>);
      }
      switch (path) {
        case 'check-ins': return this.checkIn(body as Omit<CheckIn, 'id' | 'memberName'>);
        case 'members': return this.register(body as Pick<Member, 'name' | 'branch' | 'email' | 'planId'>);
        case 'classes': return this.schedule(body as ClassInput);
        case 'plans': return this.insert(this.gym.plans, body as Plan);
        case 'trainers': return this.insert(this.gym.trainers, body as Trainer);
      }
    }
    if (request.method === 'PUT' && id && !action &&
      (area === 'members' || area === 'classes' || area === 'trainers' || area === 'plans')) {
      const record = this.gym[area].find(item => item.id === id);
      if (record) return Object.assign(record, area === 'classes' ? this.withTrainer(body as ClassInput) : body, { id });
    }
    return reject('This action is unavailable in demo mode.', 403);
  }

  private book(id: string, memberId: string) {
    const { members, classes, bookings } = this.gym;
    const session = classes.find(c => c.id === id);
    const roster = bookings.get(id);
    const member = members.find(m => m.id === memberId && m.status === 'Active');
    if (!session || !roster || !member || member.planEndDate < session.date
      || session.status !== 'Upcoming' || roster.length >= session.capacity || roster.includes(memberId)) {
      reject('Choose another member or session.');
    }
    roster.push(memberId);
    session.enrolled = roster.length;
    if (session.enrolled >= session.capacity) session.status = 'Full';
    return session;
  }

  private freeze(id: string, input: NonNullable<Member['freeze']>) {
    const { members } = this.gym;
    const member = members.find(m => m.id === id);
    if (!member || member.status !== 'Active') reject('Choose an active member.');
    const end = new Date(member.planEndDate + 'T12:00:00');
    end.setDate(end.getDate() + input.days);
    member.planEndDate = localDate(end);
    member.freeze = input;
    member.freezesUsed++;
    if (input.startDate === day()) member.status = 'Frozen';
    return null;
  }

  private checkIn(input: Omit<CheckIn, 'id' | 'memberName'>) {
    const { members, visits } = this.gym;
    const member = members.find(m => m.id === input.memberId && m.status === 'Active');
    if (!member) reject('Select an active member.');
    if (visits.some(v => v.memberId === member.id && v.date === input.date && v.time === input.time)) {
      reject('This visit is already recorded.');
    }
    const visit = { ...input, id: crypto.randomUUID(), memberName: member.name };
    visits.unshift(visit);
    member.lastVisitDate = visit.date;
    member.lastVisitTime = visit.time;
    return visit;
  }

  private register(input: Pick<Member, 'name' | 'branch' | 'email' | 'planId'>) {
    const { members, plans } = this.gym;
    const plan = plans.find(p => p.id === input.planId);
    if (!plan) reject('Select a plan.');
    if (members.some(m => m.email === input.email)) reject('Email already in use.');
    const member = newMember(input, plan);
    members.unshift(member);
    return member;
  }

  private insert<T extends { id: string }>(items: T[], input: T) {
    const item = { ...input, id: crypto.randomUUID() };
    items.unshift(item);
    return item;
  }

  private withTrainer(input: ClassInput) {
    const trainer = this.gym.trainers.find(t => t.id === input.trainerId);
    if (!trainer) reject('Choose a trainer.');
    return { ...input, trainer: trainer.name };
  }

  private schedule(input: ClassInput) {
    const session = {
      ...this.withTrainer(input), id: crypto.randomUUID(), status: 'Upcoming' as const,
      enrolled: 0, waitlist: 0,
    };
    this.gym.bookings.set(session.id, []);
    this.gym.classes.unshift(session);
    return session;
  }
}
