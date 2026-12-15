import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideSearch } from '@lucide/angular';

type BillRecord = {
  customer: string;
  invoiceNumber: string;
  date: string;
  revision: number;
  amount: number;
};

@Component({
  imports: [FormsModule, LucideSearch],
  selector: 'app-history',
  templateUrl: './history.html',
})
export class History {
  protected searchTerm = '';
  protected fromDate = '';
  protected toDate = '';

  private readonly bills: BillRecord[] = [
    {
      customer: 'CHETAK ENTERPRISES LTD.',
      invoiceNumber: 'INV-2026-052',
      date: '2026-12-09',
      revision: 2,
      amount: 33040,
    },
  ];

  protected get filteredBills(): BillRecord[] {
    const search = this.searchTerm.trim().toLowerCase();

    return this.bills.filter((bill) => {
      const matchesSearch =
        search.length === 0 ||
        bill.customer.toLowerCase().includes(search) ||
        bill.invoiceNumber.toLowerCase().includes(search);
      const matchesFrom = this.fromDate.length === 0 || bill.date >= this.fromDate;
      const matchesTo = this.toDate.length === 0 || bill.date <= this.toDate;

      return matchesSearch && matchesFrom && matchesTo;
    });
  }

  protected formatAmount(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  }

  protected formatDate(date: string): string {
    const [year, month, day] = date.split('-');
    return `${day}-${month}-${year}`;
  }
}
