import { Component, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TrainerService } from '../../services/trainer.service';
import { Paginator } from '../../../../shared/components/paginator/paginator';

@Component({
 standalone:true,selector:'app-trainers',imports:[RouterLink,Paginator],
 templateUrl: './trainers.html',
  styleUrl: './trainers.css'
})
export class Trainers {
 service=inject(TrainerService);trainers=signal<any[]>([]);total=signal(0);
 constructor(){effect(()=>this.load())}
 load(){this.service.list().subscribe(r=>{this.trainers.set(r.items);this.total.set(r.total)})}
}
