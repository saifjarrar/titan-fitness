import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ClassService } from '../../services/class.service';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';

@Component({
 standalone:true,selector:'app-classes',imports:[RouterLink,StatusBadge],
 templateUrl: './classes.html',
  styleUrl: './classes.css'
})
export class Classes {
 service=inject(ClassService); branch=signal(''); date=signal(''); branches=computed(()=>[...new Set(this.service.data().map(c=>c.branch))]); classes=computed(()=>this.service.data().filter(c=>(!this.branch()||c.branch===this.branch())&&(!this.date()||c.date===this.date()))); bookings=computed(()=>this.classes().reduce((n,c)=>n+c.enrolled,0)); fillRate=computed(()=>Math.round(this.bookings()/Math.max(1,this.classes().reduce((n,c)=>n+c.capacity,0))*100));
}
