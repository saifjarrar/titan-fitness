import { Component, HostListener, inject, signal } from '@angular/core';
import { Router, NavigationEnd, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { NewCheckinDialog } from './shared/components/new-checkin-dialog/new-checkin-dialog';
import { MatDialog } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { ToastService } from './shared/services/toast.service';

@Component({
  selector:'app-root',
  standalone:true,
  imports:[RouterOutlet,RouterLink,RouterLinkActive,FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private dialog = inject(MatDialog);
  openCheckin(){ this.menuOpen.set(false); this.dialog.open(NewCheckinDialog,{width:'650px'}); }
  toast = inject(ToastService);
  menuOpen = signal(false);

  @HostListener('document:keydown.escape')
  closeMenu() { this.menuOpen.set(false); }
  searchText = '';
  private searchTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(Router).events
      .pipe(filter(e => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => setTimeout(() => this.searchPage(this.searchText), 0));
  }

  onSearchInput(text: string) {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.searchPage(text), 250);
  }

searchPage(text: string) {
  const registry = (CSS as any).highlights;

  if (!registry) {
    return;
  }

  registry.delete('search-highlight');

  const query = text.trim().toLowerCase();
  const root = document.querySelector('.main');

  if (!query || !root) {
    return;
  }

  const ranges: Range[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);

  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const tag = node.parentElement?.tagName;

    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA') {
      continue;
    }

    const content = (node.textContent || '').toLowerCase();
    let index = content.indexOf(query);

    while (index !== -1) {
      const range = new Range();
      range.setStart(node, index);
      range.setEnd(node, index + query.length);
      ranges.push(range);
      index = content.indexOf(query, index + query.length);
    }
  }

  registry.set('search-highlight', new (window as any).Highlight(...ranges));
}
}