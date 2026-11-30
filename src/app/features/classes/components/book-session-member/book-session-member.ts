import { Component, inject, signal } from '@angular/core';
import { ClassService } from '../../services/class.service';
@Component({standalone:true,templateUrl: './book-session-member.html',
  styleUrl: './book-session-member.css'})
export class BookSessionMember {
 private service=inject(ClassService);classes=signal<any[]>([]);selected=signal('');constructor(){this.service.load();setTimeout(()=>this.classes.set(this.service.data()),200)}
}
