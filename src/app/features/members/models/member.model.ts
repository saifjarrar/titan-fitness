export type Status = 'Active' | 'Frozen' | 'Expired';

export interface Member {
  id: string;
  name: string;
  branch: string;
  status: Status;
  joinedDate: string;
  email: string;
  phone: string;
  address: string;
  planName: string;
  planPrice: number;
  planEndDate: string;
  freezesUsed: number;
  maxFreezes: number;
  guestPassesUsed: number;
  guestPassQuota: number;
}
