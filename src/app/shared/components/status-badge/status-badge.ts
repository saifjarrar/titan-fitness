import { Component, input } from '@angular/core';
import { Status } from '../../../features/members/models/member.model';
import { ClassState } from '../../../features/classes/models/fitness-class.model';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  templateUrl: './status-badge.html',
  styleUrl: './status-badge.css'
})
export class StatusBadge {
  status = input.required<Status | ClassState>();

  tone() {
    return this.status().toLowerCase();
  }
}
