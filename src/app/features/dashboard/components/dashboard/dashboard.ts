import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { CheckInService } from '../../services/checkin.service';
import { ClassService } from '../../../classes/services/class.service';

@Component({
  standalone: true,
  selector: 'app-dashboard',
  imports: [RouterLink, DecimalPipe, StatusBadge],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  checkins = inject(CheckInService);
  classes = inject(ClassService);
  activeMembers = signal(1240);
  upcoming = computed(() =>
    this.classes
      .data()
      .filter((c) => ['Upcoming', 'Active', 'Full'].includes(c.status))
      .slice(0, 4),
  );
}
