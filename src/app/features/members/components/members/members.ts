import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';

import { MemberService } from '../../services/member.service';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { Paginator } from '../../../../shared/components/paginator/paginator';
import { FilterDialog } from '../../../../shared/components/filter-dialog/filter-dialog';
import { HighlightPipe } from '../../../../shared/pipes/highlight.pipe';
import { CheckInService } from '../../../dashboard/services/checkin.service';
import { AddMemberDialog } from '../../../../shared/components/add-member-dialog/add-member-dialog';

@Component({
  standalone: true,

  selector: 'app-members',

  imports: [
    RouterLink,
    StatusBadge,
    Paginator,
    FilterDialog,
    HighlightPipe
  ],

  templateUrl: './members.html',
  styleUrl: './members.css'
})

export class Members {

  service = inject(MemberService);

  checkins = inject(CheckInService);

  private dialog = inject(MatDialog);

  members = signal<any[]>([]);

  total = signal(0);

  page = signal(1);

  filterOpen = signal(false);


  constructor() {
  this.load();
}

  load() {

    this.service.list().subscribe(r => {

      this.members.set(r.items);

      this.total.set(r.total);

      this.page.set(this.service.page());

    });

  }
  onSearch(value: string) {
  this.service.search.set(value);
  this.service.page.set(1);
  this.load();
}


  changePage(p: number) {

    this.service.page.set(p);

    this.load();

  }


  applyFilters(f: { branch: string, status: string }) {

    this.service.branch.set(f.branch);

    this.service.status.set(f.status);

    this.service.page.set(1);

    this.load();

  }


  add() {

    const dialogRef = this.dialog.open(
      AddMemberDialog,
      {
        width: '450px'
      }
    );

    dialogRef.afterClosed().subscribe(result => {

      if (result) {
        this.load();
      }

    });

  }

}