import { Icon } from '../../../../shared/components/icon/icon';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { PlanService } from '../../services/plan.service';
import { Paginator } from '../../../../shared/components/paginator/paginator';

@Component({
  standalone: true,
  selector: 'app-plans',
  imports: [Icon, RouterLink, CurrencyPipe, Paginator],
  templateUrl: './plans.html',
  styleUrl: './plans.css',
})
export class Plans {
  readonly service = inject(PlanService);
  readonly directory = this.service.directory();
}
