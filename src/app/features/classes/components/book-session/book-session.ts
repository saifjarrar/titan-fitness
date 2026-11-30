import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ClassService } from '../../services/class.service';
@Component({standalone:true,imports:[RouterLink],templateUrl: './book-session.html',
  styleUrl: './book-session.css'})
export class BookSession {
 private route=inject(ActivatedRoute);private service=inject(ClassService);cls=signal<any>(null);booked=signal(false);
 constructor(){this.service.get(this.route.snapshot.paramMap.get('id')!).subscribe(c=>this.cls.set(c))}
}
