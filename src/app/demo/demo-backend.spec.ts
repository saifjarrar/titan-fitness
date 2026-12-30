import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { DemoBackend } from './demo-backend';
import { day } from './sample-gym';

describe('Local demo', () => {
  let client: HttpClient;

  beforeEach(() => {
    client = new HttpClient(new DemoBackend());
  });

  it('returns a fictional manager with no owner access', async () => {
    expect(await firstValueFrom(client.get('/api/session'))).toEqual({
      email: 'demo@example.com', isOwner: false,
    });
  });

  it.each(['/api/invitations', '/api/access/code', '/api/access/confirm', '/api/session/login'])(
    'blocks account operations on %s',
    async url => {
      await expect(firstValueFrom(client.post(url, {}))).rejects.toMatchObject({ status: 403 });
    },
  );

  it('reserves the final seat once and resets bookings in a new instance', async () => {
    const url = '/api/classes/class-3';
    const book = () => firstValueFrom(client.post(url + '/bookings/TF-101', {}));
    expect(await book()).toMatchObject({ enrolled: 8, status: 'Full' });
    await expect(book()).rejects.toMatchObject({ status: 400 });
    const fresh = new HttpClient(new DemoBackend());
    expect(await firstValueFrom(fresh.get(url))).toMatchObject({ enrolled: 7, status: 'Upcoming' });
  });

  it('updates dashboard attendance and prevents duplicate visits', async () => {
    const overview = () => firstValueFrom(client.get<{ checkIns: number }>('/api/dashboard'));
    const before = await overview();
    const visit = { memberId: 'TF-109', date: day(), time: '00:00', branch: 'Downtown Branch' };
    await firstValueFrom(client.post('/api/check-ins', visit));
    expect((await overview()).checkIns).toBe(before.checkIns + 1);
    await expect(firstValueFrom(client.post('/api/check-ins', visit))).rejects.toMatchObject({ status: 400 });
  });

  it('finds a newly registered member through directory filters', async () => {
    const input = { name: 'Test Member', email: 'test@example.com', branch: 'Uptown Branch', planId: 'plan-1' };
    await firstValueFrom(client.post('/api/members', input));
    const result = await firstValueFrom(client.get('/api/members', {
      params: { search: 'test member', branch: input.branch },
    }));
    expect(result).toMatchObject({ total: 1, items: [{ ...input, status: 'Active' }] });
  });
});
