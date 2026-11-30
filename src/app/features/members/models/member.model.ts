export type MemberStatus = 'Active' | 'Frozen' | 'Expired';

export interface Member {
  id: string;
  name: string;
  branch: string;
  status: MemberStatus;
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
