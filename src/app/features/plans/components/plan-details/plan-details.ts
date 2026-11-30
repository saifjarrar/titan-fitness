import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PlanService } from '../../services/plan.service';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
 standalone:true,selector:'app-plan-details',imports:[FormsModule,RouterLink,CurrencyPipe],
 templateUrl: './plan-details.html',
  styleUrl: './plan-details.css'
})
export class PlanDetails {
 private route=inject(ActivatedRoute);private router=inject(Router);private service=inject(PlanService);private toast=inject(ToastService);
 id=this.route.snapshot.paramMap.get('id');isNew=computed(()=>!this.id);isView=computed(()=>!!this.id&&!this.route.snapshot.url.some(s=>s.path==='edit'));
 name=signal('');price=signal(0);duration=signal(1);published=signal(true);maxFreezeDays=signal(30);maxFreezes=signal(2);guestPassQuota=signal(5);access=signal('All Branches');
 constructor(){if(this.id)this.service.get(this.id).subscribe(p=>{this.name.set(p.name);this.price.set(p.price);this.duration.set(p.durationMonths);this.published.set(p.isPublished);this.maxFreezeDays.set(p.maxFreezeDays);this.maxFreezes.set(p.maxFreezes);this.guestPassQuota.set(p.guestPassQuota);this.access.set(p.accessScope)})}
 save(){const p={name:this.name(),price:this.price(),durationMonths:this.duration(),isPublished:this.published(),maxFreezeDays:this.maxFreezeDays(),maxFreezes:this.maxFreezes(),guestPassQuota:this.guestPassQuota(),accessScope:this.access()};const req=this.id?this.service.update(this.id,p):this.service.create(p);req.subscribe(()=>{this.toast.show('Plan saved.');this.router.navigate(this.id?['/plans',this.id]:['/plans'])})}
}
