import { Member } from '../features/members/models/member.model';
import { Plan } from '../features/plans/models/plan.model';
import { Trainer } from '../features/trainers/models/trainer.model';
import { FitnessClass } from '../features/classes/models/fitness-class.model';
import { CheckIn } from '../features/dashboard/models/check-in.model';
import { localDate, localTime } from '../shared/utils/local-date';

export function day(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return localDate(date);
}

export function newMember(input: Pick<Member, 'name' | 'branch' | 'email'>, plan: Plan): Member {
  const end = new Date();
  end.setMonth(end.getMonth() + plan.durationMonths);
  return {
    ...input, id: crypto.randomUUID(), phone: '', address: '', status: 'Active',
    joinedDate: day(), planId: plan.id, planName: plan.name, planPrice: plan.price,
    planEndDate: localDate(end), freezesUsed: 0, maxFreezes: plan.maxFreezes,
    maxFreezeDays: plan.maxFreezeDays, guestPassesUsed: 0, guestPassQuota: plan.guestPassQuota,
  };
}

export function sampleGym() {
  const branches = ['Downtown Branch', 'Uptown Branch'];
  const plans: Plan[] = ['Monthly', 'Quarterly', 'Annual'].map((name, i) => ({
    name, id: 'plan-' + i, price: [35, 90, 310][i], durationMonths: [1, 3, 12][i],
    isPublished: true, accessScope: 'All Branches', maxFreezes: 2, maxFreezeDays: 14,
    guestPassQuota: i + 1,
  }));
  const trainers: Trainer[] = ['Nora Sami', 'Omar Ali', 'Jad Nabil'].map((name, i) => ({
    name, id: 'trainer-' + i, specialty: ['Yoga', 'Strength', 'Cycling'][i],
    branch: branches[i % 2], email: 'coach' + i + '@example.com', phone: '', isActive: true,
  }));
  const names = [
    'Lina Omar', 'Zaid Hassan', 'Maya Khalil', 'Rami Noor', 'Sara Ali', 'Dana Adam',
    'Jana Nasser', 'Hala Adel', 'Yara Amin', 'Tala Zain', 'Adam Kareem', 'Salma Jad',
  ];
  const members = names.map((name, i) => {
    const member = newMember({
      name, branch: branches[i % 2], email: 'member' + i + '@example.com',
    }, plans[i % 3]);
    member.id = 'TF-' + (101 + i);
    member.joinedDate = day(-90);
    member.planEndDate = day(i === 11 ? -3 : 4 + i * 6);
    if (i === 11) member.status = 'Expired';
    if (i === 10) {
      member.status = 'Frozen';
      member.freeze = { startDate: day(-2), days: 7, reason: 'Travel', notes: '' };
      member.freezesUsed = 1;
    }
    return member;
  });
  const classes: FitnessClass[] = ['Morning flow', 'Strength training', 'Indoor cycling',
    'Power yoga', 'Core strength', 'Sprint intervals'].map((name, i) => {
    const trainer = trainers[i % 3];
    const date = day(Math.floor(i / 3));
    const startTime = ['09:00', '16:30', '20:00'][i % 3];
    return {
      name, date, startTime, id: 'class-' + i, branch: trainer.branch,
      trainer: trainer.name, trainerId: trainer.id, studio: 'Studio A', duration: 45,
      capacity: 8, enrolled: [4, 6, 5, 7, 3, 2][i], waitlist: 0, description: '',
      status: date === day() && startTime <= localTime() ? 'Completed' : 'Upcoming',
    };
  });
  const bookings = new Map(classes.map(c => [
    c.id, members.slice(10 - c.enrolled, 10).map(m => m.id),
  ]));
  const visits: CheckIn[] = [];
  for (let ago = 0; ago < 60; ago++) {
    const count = [5, 8, 6, 9, 4, 7, 5, 3, 6, 4][ago % 10];
    for (const member of members.slice(0, count)) {
      const time = ago ? '14:00' : localTime();
      visits.push({
        id: 'visit-' + visits.length, date: day(-ago), time, memberId: member.id,
        memberName: member.name, branch: member.branch, notes: '',
      });
      member.lastVisitDate ??= day(-ago);
      member.lastVisitTime ??= time;
    }
  }
  return { plans, trainers, members, classes, bookings, visits, branches };
}

export type DemoGym = ReturnType<typeof sampleGym>;
