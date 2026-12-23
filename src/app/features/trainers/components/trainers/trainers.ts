import { Icon } from '../../../../shared/components/icon/icon';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TrainerService } from '../../services/trainer.service';
import { Paginator } from '../../../../shared/components/paginator/paginator';

@Component({
  standalone: true,
  selector: 'app-trainers',
  imports: [Icon, RouterLink, Paginator],
  templateUrl: './trainers.html',
  styleUrl: './trainers.css',
})
export class Trainers {
  readonly service = inject(TrainerService);
  readonly directory = this.service.directory();
}
