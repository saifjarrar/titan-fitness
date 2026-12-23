import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { finalize } from 'rxjs';
import { SessionService } from '../../../core/services/session.service';
import { describeError } from '../../../core/services/portal.interceptor';

@Component({
  selector: 'app-sign-in',
  standalone: true,
  templateUrl: './sign-in.html',
  styleUrl: './sign-in.css',
})
export class SignIn {
  readonly auth = inject(SessionService);
  private readonly http = inject(HttpClient);
  readonly mode = signal<'login' | 'request' | 'verify'>('login');
  readonly email = signal('');
  readonly visible = signal(false);
  readonly busy = signal(false);
  readonly note = signal('');
  readonly error = signal('');
  switchTo(mode: 'login' | 'request' | 'verify') {
    this.mode.set(mode);
    this.note.set('');
    this.visible.set(false);
    this.error.set('');
    this.auth.error.set('');
  }
  send() {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    this.http
      .post('/api/access/code', { email: this.email().trim() })
      .pipe(finalize(() => this.busy.set(false)))
      .subscribe({
        next: () => {
          this.switchTo('verify');
          this.note.set(
            'If this address is authorized, check your inbox for a six-digit code. It expires in 10 minutes.',
          );
        },
        error: (e) => this.error.set(describeError(e)),
      });
  }
  confirm(code: string, password: string, repeat: string) {
    if (this.busy()) return;
    if (password !== repeat) {
      this.error.set('Passwords do not match. Please re-enter them.');
      return;
    }
    this.busy.set(true);
    this.http
      .post('/api/access/confirm', { email: this.email().trim(), code, password })
      .pipe(finalize(() => this.busy.set(false)))
      .subscribe({
        next: () => {
          this.switchTo('login');
          this.note.set('Password saved. Sign in with your new password.');
        },
        error: (e) => this.error.set(describeError(e)),
      });
  }
}
