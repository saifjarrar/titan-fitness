import { Component, computed, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { SessionService } from '../../../core/services/session.service';
import { RequestState, describeError } from '../../../core/services/portal.interceptor';
import { apiQuery } from '../../../core/services/api-query';

interface Manager {
  id: string;
  email: string;
  disabled: boolean;
  verified: boolean;
  isOwner: boolean;
}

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
  readonly owner = !!this.auth.session()?.isOwner;
  readonly managing = signal(this.owner && !!inject(MAT_DIALOG_DATA));
  readonly notice = signal('');
  readonly error = signal('');
  readonly selected = signal<Manager | null>(null);
  readonly search = signal('');
  readonly accounts = apiQuery<Manager[]>(
    '/api/accounts',
    () => (this.managing() ? {} : null),
    [],
    ['accounts', 'invitations'],
  );
  readonly matches = computed(() => {
    const term = this.search().trim().toLowerCase();
    return this.accounts.data().filter((account) => account.email.toLowerCase().includes(term));
  });

  showAccounts(managing: boolean) {
    this.reset();
    this.selected.set(null);
    this.managing.set(managing && this.owner);
  }

  confirm(account: Manager | null) {
    this.reset();
    this.selected.set(account);
  }

  changeAccess(account: Manager) {
    if (this.state.saving() || account.isOwner || account !== this.selected()) return;
    this.reset();
    const disabled = !account.disabled;
    this.http
      .put('/api/accounts/' + encodeURIComponent(account.id) + '/access', { disabled })
      .subscribe({
        next: () => {
          this.selected.set(null);
          this.notice.set(account.email + (disabled ? ' was disabled.' : ' was enabled.'));
        },
        error: (failure) => this.fail(failure),
      });
  }

  invite(input: HTMLInputElement) {
    this.reset();
    this.http.post('/api/invitations', { email: input.value.trim() }).subscribe({
      next: () => {
        input.value = '';
        this.search.set('');
        this.notice.set(
          'Invitation sent. Use the email code on the sign-in screen to activate the account.',
        );
      },
      error: (failure) => this.fail(failure),
    });
  }

  changePassword() {
    this.reset();
    this.http.post('/api/access/code', { email: this.auth.session()?.email }).subscribe({
      next: () =>
        this.notice.set(
          'Check your email. Sign out and choose “Have a verification code?” within 10 minutes.',
        ),
      error: (failure) => this.fail(failure),
    });
  }

  private reset() {
    this.notice.set('');
    this.error.set('');
  }

  private fail(failure: HttpErrorResponse) {
    this.error.set(describeError(failure));
  }
}
