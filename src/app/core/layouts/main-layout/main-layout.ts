import {
  Component,
  HostListener,
  computed,
  inject,
  signal,
  viewChild,
  ElementRef,
} from '@angular/core';
import { SessionService } from '../../services/session.service';
import { RouterLink, RouterLinkActive, RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import { ToastService } from '../../../shared/services/toast.service';
import { Icon } from '../../../shared/components/icon/icon';
import { WorkspaceService } from '../../services/workspace.service';
@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, Icon],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css',
})
export class MainLayoutComponent {
  readonly auth = inject(SessionService);
  readonly state = signal<'loading' | 'ready' | 'failed'>('loading');
  readonly navigation = [
    { path: 'dashboard', text: 'Dashboard' },
    { path: 'members', text: 'Members' },
    { path: 'classes', text: 'Classes' },
    { path: 'trainers', text: 'Trainers' },
    { path: 'plans', text: 'Plans' },
  ] as const;
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  readonly workspace = inject(WorkspaceService);
  readonly toast = inject(ToastService);
  readonly menuOpen = signal(false);
  readonly collapsed = signal(false);
  readonly mobile = signal(matchMedia('(max-width: 1024px)').matches);
  readonly noticesOpen = signal(false);
  readonly query = signal('');
  readonly selected = signal(0);
  readonly results = computed(() => this.workspace.lookup(this.query()));
  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('search');
  private readonly navToggle = viewChild.required<ElementRef<HTMLButtonElement>>('navToggle');
  private readonly closeButton = viewChild.required<ElementRef<HTMLButtonElement>>('closeButton');
  load() {
    this.state.set('loading');
    this.workspace
      .load()
      .subscribe({ next: () => this.state.set('ready'), error: () => this.state.set('failed') });
  }
  constructor() {
    this.load();
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.dismiss());
  }
  @HostListener('window:resize')
  resize() {
    this.mobile.set(matchMedia('(max-width: 1024px)').matches);
    if (!this.mobile()) this.menuOpen.set(false);
  }
  @HostListener('document:keydown.escape')
  dismiss() {
    if (this.menuOpen()) {
      this.menuOpen.set(false);
      setTimeout(() => this.navToggle().nativeElement.focus());
    }
    this.noticesOpen.set(false);
    this.query.set('');
    this.selected.set(0);
  }
  @HostListener('document:keydown', ['$event'])
  shortcut(event: KeyboardEvent) {
    if (
      (event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === 'k' &&
      !this.dialog.openDialogs.length
    ) {
      event.preventDefault();
      this.dismiss();
      setTimeout(() => this.search().nativeElement.focus());
    }
  }
  @HostListener('document:click', ['$event'])
  outside(event: MouseEvent) {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (!target.closest('.lookup')) this.query.set('');
    if (!target.closest('.alerts')) this.noticesOpen.set(false);
  }
  openMenu() {
    this.menuOpen.set(true);
    setTimeout(() => this.closeButton().nativeElement.focus());
  }
  move(step: number, event: Event) {
    event.preventDefault();
    const count = this.results().length;
    if (count) this.selected.update((i) => (i + step + count) % count);
  }
  choose() {
    const item = this.results()[this.selected()];
    if (item) {
      void this.router.navigate(item.link);
      this.dismiss();
    }
  }
  async manageAccess() {
    this.dismiss();
    const { ManagerAccess } =
      await import('../../../features/access/manager-access/manager-access');
    this.dialog.open(ManagerAccess, { width: '440px', ariaLabel: 'Manager access' });
  }
  async openCheckin() {
    this.dismiss();
    const { NewCheckinDialog } =
      await import('../../../features/dashboard/components/new-checkin-dialog/new-checkin-dialog');
    this.dialog.open(NewCheckinDialog, { width: '520px', ariaLabel: 'New check-in' });
  }
}
