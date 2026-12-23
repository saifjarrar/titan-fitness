import { Injectable } from '@angular/core';
import { CheckIn } from '../models/check-in.model';
import { ApiCollection } from '../../../core/services/api-collection';

@Injectable({ providedIn: 'root' })
export class CheckInService extends ApiCollection<CheckIn> {
  constructor() {
    super('/api/check-ins');
  }
  create(input: Omit<CheckIn, 'id' | 'memberName'>) {
    return this.save(input);
  }
}
