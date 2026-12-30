import { HttpParams } from '@angular/common/http';
import { day, DemoGym } from './sample-gym';

export function page<T>(records: T[], params: HttpParams) {
  const size = Number(params.get('pageSize')) || 10;
  const start = ((Number(params.get('page')) || 1) - 1) * size;
  return { items: records.slice(start, start + size), total: records.length };
}

export function dashboard(gym: DemoGym, params: HttpParams) {
  const today = day();
  const sessions = gym.classes.filter(c => c.date === today);
  const bookings = sessions.reduce((sum, c) => sum + c.enrolled, 0);
  const capacity = sessions.reduce((sum, c) => sum + c.capacity, 0);
  const length = Number(params.get('days')) || 7;
  const count = (date: string) => gym.visits.filter(v => v.date === date).length;
  const attendance = Array.from({ length }, (_, i) => {
    const date = day(i + 1 - length);
    return { date, count: count(date), prior: count(day(i + 1 - 2 * length)) };
  });
  const visits = page(gym.visits, params);
  const recent = {
    total: visits.total,
    items: visits.items.map(visit => ({
      visit, planName: gym.members.find(m => m.id === visit.memberId)?.planName,
    })),
  };
  return {
    today, sessions, bookings, attendance, recent,
    members: gym.members.length, checkIns: count(today), classCount: sessions.length,
    active: gym.members.filter(m => m.status === 'Active').length,
    frozen: gym.members.filter(m => m.status === 'Frozen').length,
    expired: gym.members.filter(m => m.status === 'Expired').length,
    expiring: expiring(gym).length, openSpots: capacity - bookings,
    occupancy: capacity ? Math.round(100 * bookings / capacity) : null,
  };
}

export function expiring(gym: DemoGym) {
  return gym.members.filter(m => m.planEndDate >= day() && m.planEndDate <= day(7));
}

export function readDemo(gym: DemoGym, path: string, params: HttpParams) {
  const [area, id] = path.split('/');
  const term = params.get('search')?.trim().toLowerCase() ?? '';
  const matches = (item: { name: string; id: string }) =>
    (item.name + ' ' + item.id).toLowerCase().includes(term);
  const filter = (key: string, value: string) => !params.get(key) || params.get(key) === value;
  switch (path) {
    case 'session': return { email: 'demo@example.com', isOwner: false };
    case 'dashboard': return dashboard(gym, params);
    case 'dashboard/visits': return dashboard(gym, params).recent;
    case 'options/members': return gym.members.filter(m => m.status === 'Active' && matches(m));
    case 'options/trainers': return gym.trainers.filter(t => t.isActive);
    case 'options/plans': return gym.plans.filter(p => p.isPublished);
    case 'check-ins':
      return page(gym.visits.filter(v => filter('memberId', v.memberId)), params).items;
    case 'reminders':
      return expiring(gym).map(m => ({
        label: m.name, detail: 'Membership ends ' + m.planEndDate, linkPath: ['/members', m.id],
      }));
    case 'search':
      return (['members', 'classes', 'trainers', 'plans'] as const).flatMap(key =>
        gym[key].filter(matches).map(item => ({
          label: item.name, detail: key, linkPath: ['/' + key, item.id],
        })),
      ).slice(0, 10);
    case 'members':
      return page(gym.members.filter(m => matches(m) && filter('branch', m.branch)
        && filter('status', m.status)), params);
    case 'trainers':
      return page(gym.trainers.filter(t => matches(t) && filter('branch', t.branch)
        && filter('status', t.isActive ? 'Active' : 'Inactive')), params);
    case 'plans':
      return page(gym.plans.filter(p => matches(p) && filter('accessScope', p.accessScope)
        && filter('durationMonths', String(p.durationMonths))), params);
    case 'classes': {
      const classes = gym.classes.filter(c => filter('branch', c.branch) && filter('date', c.date)
        && (params.get('booking') !== 'true' || c.status === 'Upcoming'));
      return {
        ...page(classes, params), branches: gym.branches,
        bookings: classes.reduce((total, c) => total + c.enrolled, 0),
        capacity: classes.reduce((total, c) => total + c.capacity, 0),
      };
    }
  }
  if (path === 'classes/' + id + '/bookings') return gym.bookings.get(id);
  if (area === 'classes' || area === 'plans' || area === 'members' || area === 'trainers') {
    return gym[area].find(item => item.id === id);
  }
  return undefined;
}
