import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideFilePlus } from '@lucide/angular';

@Component({
  imports: [RouterLink, LucideFilePlus],
  selector: 'app-home',
  templateUrl: './home.html',
})
export class Home {
  protected readonly summaryCards:any = [
    // { label: 'Total bills', value: '1' },
    // { label: 'This month', value: '1' },
    // { label: 'Month total', value: '₹33,040.00' },
  ];

  protected readonly recentBills = [
    {
      customer: 'CHETAK ENTERPRISES LTD.',
      number: 'INV-2026-052',
      date: '09-12-2026',
      amount: '₹33,040.00',
    },
  ];
}
