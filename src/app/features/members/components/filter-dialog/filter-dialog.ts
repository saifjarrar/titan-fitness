import { Component, input, output, linkedSignal } from '@angular/core';
import { A11yModule } from '@angular/cdk/a11y';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-filter-dialog',
  standalone: true,
  imports: [FormsModule, A11yModule],
  templateUrl: './filter-dialog.html',
  styleUrl: './filter-dialog.css',
})
export class FilterDialog {
  open = input(false);
  initialBranch = input('');
  initialStatus = input('');
  filtersApplied = output<{ branch: string; status: string }>();
  close = output<void>();
  branch = linkedSignal(() => (this.open() ? this.initialBranch() : ''));
  status = linkedSignal(() => (this.open() ? this.initialStatus() : ''));

  apply() {
    this.filtersApplied.emit({ branch: this.branch(), status: this.status() });
    this.close.emit();
  }
}
