import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MatDialogRef } from '@angular/material/dialog';
import { SessionService } from '../../../core/services/session.service';
import { RequestState, describeError } from '../../../core/services/portal.interceptor';

@Component({
  standalone: true,
  selector: 'app-manager-access',
  templateUrl: './manager-access.html',
  styleUrl: './manager-access.css',
})
export class ManagerAccess {
  private readonly http = inject(HttpClient);
  readonly dialog = inject(MatDialogRef<ManagerAccess>);
  readonly auth = inject(SessionService);
  readonly state = inject(RequestState);
  readonly notice = signal('');
  readonly error = signal('');
  invite(email: string) {
    this.notice.set('');
    this.error.set('');
    this.http.post('/api/invitations', { email: email.trim() }).subscribe(() => {
      this.notice.set(
        'Invitation sent. The manager can choose “Have a verification code?” on the sign-in screen.',
      );
    });
  }
  changePassword() {
    this.notice.set('');
    this.error.set('');
    this.http.post('/api/access/code', { email: this.auth.session()?.email }).subscribe({
      next: () =>
        this.notice.set(
          'Check your email. Sign out and choose “Have a verification code?” to set a new password within 10 minutes.',
        ),
      error: (e) => this.error.set(describeError(e)),
    });
  }
}
