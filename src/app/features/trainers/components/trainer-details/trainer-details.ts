import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TrainerService } from '../../services/trainer.service';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
 standalone:true,selector:'app-trainer-details',imports:[FormsModule,RouterLink],
 templateUrl: './trainer-details.html',
  styleUrl: './trainer-details.css'
})
export class TrainerDetails {
 private route=inject(ActivatedRoute);private router=inject(Router);private service=inject(TrainerService);private toast=inject(ToastService);
 id=this.route.snapshot.paramMap.get('id');isNew=computed(()=>!this.id);isView=computed(()=>!!this.id&&!this.route.snapshot.url.some(s=>s.path==='edit'));
 name=signal('');specialty=signal('');branch=signal('Downtown Branch');email=signal('');phone=signal('');active=signal(true);
 constructor(){if(this.id)this.service.get(this.id).subscribe(t=>{this.name.set(t.name);this.specialty.set(t.specialty);this.branch.set(t.branch);this.email.set(t.email);this.phone.set(t.phone);this.active.set(t.isActive)})}
 save(){const t={name:this.name(),specialty:this.specialty(),branch:this.branch(),email:this.email(),phone:this.phone(),isActive:this.active()};const req=this.id?this.service.update(this.id,t):this.service.create(t);req.subscribe(()=>{this.toast.show('Trainer saved.');this.router.navigate(this.id?['/trainers',this.id]:['/trainers'])})}
}
