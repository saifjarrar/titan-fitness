import { Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector:'app-filter-dialog',standalone:true,imports:[FormsModule],
  templateUrl: './filter-dialog.html',
  styleUrl: './filter-dialog.css'
})
export class FilterDialog {
  open=input(false); initialBranch=input(''); initialStatus=input('');
  filtersApplied=output<{branch:string,status:string}>(); close=output<void>();
  branch=signal(''); status=signal('');
  constructor(){ }
  apply(){this.filtersApplied.emit({branch:this.branch(),status:this.status()});this.close.emit()}
}
