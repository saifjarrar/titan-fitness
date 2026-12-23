import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-paginator',
  standalone: true,
  templateUrl: './paginator.html',
  styleUrl: './paginator.css',
})
export class Paginator {
  total = input(0);
  page = input(1);
  pageSize = input(5);
  pageChange = output<number>();
  readonly pages = computed(() => {
    const last = Math.ceil(this.total() / this.pageSize());
    const start = Math.max(1, Math.min(this.page() - 1, last - 2));
    const nearby = Array.from({ length: Math.min(3, last) }, (_, index) => start + index);
    return [...new Set([1, ...nearby, last])];
  });
}
