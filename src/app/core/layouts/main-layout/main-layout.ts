import {
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { ToastService } from '../../../shared/services/toast.service';
import { highlightPage } from './highlight-page';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css',
})
export class MainLayoutComponent {
  private readonly dialog = inject(MatDialog);
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');
  private searchTimer?: ReturnType<typeof setTimeout>;
  readonly toast = inject(ToastService);
  readonly menuOpen = signal(false);
  searchText = '';

  constructor() {
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.scheduleSearch(this.searchText, 0));

    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.searchTimer);
      CSS.highlights?.delete('search-highlight');
    });
  }

  @HostListener('document:keydown.escape')
  closeMenu() {
    this.menuOpen.set(false);
  }

  async openCheckin() {
    this.closeMenu();
    const { NewCheckinDialog } =
      await import('../../../features/dashboard/components/new-checkin-dialog/new-checkin-dialog');
    this.dialog.open(NewCheckinDialog, { width: '650px' });
  }

  onSearchInput(text: string) {
    this.scheduleSearch(text, 250);
  }

  private scheduleSearch(text: string, delay: number) {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => highlightPage(this.main().nativeElement, text), delay);
  }
}
