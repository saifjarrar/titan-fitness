import { Component, inject, signal } from '@angular/core';
import { ClassService } from '../../services/class.service';
@Component({
  standalone: true,
  templateUrl: './book-session-member.html',
  styleUrl: './book-session-member.css',
})
export class BookSessionMember {
  readonly classes = inject(ClassService).data.asReadonly();
  readonly selected = signal('');
}
