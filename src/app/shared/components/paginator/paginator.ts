import { Component, input, output } from '@angular/core';

@Component({
  selector:'app-paginator',standalone:true,
  templateUrl: './paginator.html',
  styleUrl: './paginator.css'
})
export class Paginator {
  total=input(0); page=input(1); pageSize=input(5); pageChange=output<number>();
  pages(){return Array.from({length:Math.max(1,Math.ceil(this.total()/this.pageSize()))},(_,i)=>i+1)}
}
