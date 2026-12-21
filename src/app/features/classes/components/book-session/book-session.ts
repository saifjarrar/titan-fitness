import { FitnessClass } from '../../models/fitness-class.model';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ClassService } from '../../services/class.service';
@Component({
  standalone: true,
  imports: [RouterLink],
  templateUrl: './book-session.html',
  styleUrl: './book-session.css',
})
export class BookSession {
  private readonly route = inject(ActivatedRoute);
  private readonly service = inject(ClassService);
  cls = signal<FitnessClass | null>(null);
  booked = signal(false);

  constructor() {
    this.service.get(this.route.snapshot.paramMap.get('id')!).subscribe((c) => this.cls.set(c));
  }
}
