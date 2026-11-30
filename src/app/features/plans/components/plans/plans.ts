import { Component, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { PlanService } from '../../services/plan.service';
import { Paginator } from '../../../../shared/components/paginator/paginator';

@Component({
 standalone:true,selector:'app-plans',imports:[RouterLink,CurrencyPipe,Paginator],
 templateUrl: './plans.html',
  styleUrl: './plans.css'
})
export class Plans {
 service=inject(PlanService);plans=signal<any[]>([]);total=signal(0);
 constructor(){effect(()=>this.load())}
 load(){this.service.list().subscribe(r=>{this.plans.set(r.items);this.total.set(r.total)})}
}
