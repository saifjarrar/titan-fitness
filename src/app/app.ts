import { SignIn } from './features/access/sign-in/sign-in';
import { SessionService } from './core/services/session.service';
import { RequestState } from './core/services/portal.interceptor';
import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, SignIn],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly auth = inject(SessionService);
  readonly requests = inject(RequestState);
  constructor() {
    this.auth.load();
  }
}
