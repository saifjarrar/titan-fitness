export interface Plan {
  id: string;
  name: string;
  price: number;
  durationMonths: number;
  isPublished: boolean;
  maxFreezeDays: number;
  maxFreezes: number;
  guestPassQuota: number;
  accessScope: string;
}
