export type ClassState = 'Upcoming' | 'Active' | 'Full' | 'Completed' | 'Cancelled';

export interface FitnessClass {
  id: string;
  name: string;
  branch: string;
  trainerId: string | null;
  trainer: string;
  studio: string;
  date: string;
  startTime: string;
  capacity: number;
  duration: number;
  status: ClassState;
  description: string;
  enrolled: number;
  waitlist: number;
}
