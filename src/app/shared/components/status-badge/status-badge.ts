import { Component, input } from '@angular/core';
import { Status, ClassState } from '../../../models/models';

@Component({
  selector:'app-status-badge',standalone:true,
  templateUrl: './status-badge.html',
  styleUrl: './status-badge.css'
})
export class StatusBadge {
  status=input.required<Status|ClassState>();
  tone(){return this.status().toLowerCase()}
}
