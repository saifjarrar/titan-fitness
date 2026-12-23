export type Status = 'Active' | 'Frozen' | 'Expired';

export interface Member {
  id: string;
  name: string;
  branch: string;
  status: Status;
  lastVisitDate?: string | null;
  lastVisitTime?: string | null;
  joinedDate: string;
  email: string;
  phone: string;
  address: string;
  planId: string | null;
  maxFreezeDays: number;
  planName: string;
  planPrice: number;
  planEndDate: string;
  freeze?: { startDate: string; days: number; reason: string; notes: string };
  freezesUsed: number;
  maxFreezes: number;
  guestPassesUsed: number;
  guestPassQuota: number;
}
