import { DatePipe } from '@angular/common';
import { Component, OnDestroy, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  LucideDownload,
  LucideEdit,
  LucideFileDown,
  LucideFileText,
  LucidePlus,
  LucideSearch,
  LucideTrash2,
} from '@lucide/angular';
import { toast } from 'ngx-sonner';
import { Subscription, finalize } from 'rxjs';
import { ApiEndpoint } from '../../../core/config/api-endpoint';
import { Api } from '../../../core/services/api';

interface Invoice {
  _id: string;
  invoiceNumber: string;
  invoiceDate: string;
  customer: { name: string } | null;
}

@Component({
  imports: [
    DatePipe,
    RouterLink,
    LucideDownload,
    LucideEdit,
    LucideFileDown,
    LucideFileText,
    LucidePlus,
    LucideSearch,
    LucideTrash2,
  ],
  selector: 'app-invoice-list',
  templateUrl: './invoice-list.html',
})
export class InvoiceList implements OnDestroy {
  api = inject(Api);
  endpoint = inject(ApiEndpoint);
  router = inject(Router);

  pageSize = 20;
  page = 1;
  hasMore = true;
  request?: Subscription;
  timer?: ReturnType<typeof setTimeout>;

  invoices = signal<Invoice[]>([]);
  search = signal('');
  isLoading = signal(false);
  loadError = signal(false);

  constructor() {
    this.loadInvoices();
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
    this.request?.unsubscribe();
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value.trim();
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      if (value === this.search()) return;
      this.search.set(value);
      this.loadInvoices(true);
    }, 300);
  }

  onScroll(el: HTMLElement): void {
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 100) {
      this.loadInvoices();
    }
  }

  loadInvoices(reset = false): void {
    if (reset) {
      this.request?.unsubscribe();
      this.invoices.set([]);
      this.page = 1;
      this.hasMore = true;
    }
    if (this.isLoading() || !this.hasMore) return;

    this.isLoading.set(true);
    this.loadError.set(false);

    const url =
      `${this.endpoint.baseUrl}/${this.endpoint.invoice.getInvoices}` +
      `?page=${this.page}&pageSize=${this.pageSize}&search=${encodeURIComponent(this.search())}`;

    this.request = this.api
      .get<{ data: Invoice[] }>(url)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: ({ data }) => {
          this.invoices.update((list) => [...list, ...data]);
          this.page++;
          this.hasMore = data.length === this.pageSize;
        },
        error: () => {
          this.loadError.set(true);
          toast.error('Unable to load invoices. Please try again.');
        },
      });
  }

  // the server builds the PDF the first time, then the browser's viewer shows it
  generatePdf(invoice: Invoice): void {
    const url = `${this.endpoint.baseUrl}/${this.endpoint.invoice.generateInvoicePdf}/${invoice._id}`;
    this.api.post(url, {}).subscribe({
      next: () => {
        toast.success('Invoice generated successfully')
      },
      error: (err) => {
        console.log(err);
      },
    });
    // window.open(url, '_blank');
  }

  editInvoice(invoice: Invoice): void {
    this.router.navigate(['/invoice/edit', invoice._id]);
  }

  downloadPdf(invoice: Invoice) {
    const url = `${this.endpoint.baseUrl}/${this.endpoint.invoice.downloadInvoicePdf}/${invoice._id}`;
    this.api.getWithHeaders(url, { responseType: 'blob' }).subscribe({
      next: (blob: any) => {
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `${invoice.invoiceNumber}.pdf`;
        link.click();

        URL.revokeObjectURL(url);
      },
      error: (error) => {
        console.error('Download failed:', error);
      },
    });
  }

  removeInvoice(invoice: Invoice): void {
    if (!confirm(`Delete invoice "${invoice.invoiceNumber}"?`)) return;

    const url =
      `${this.endpoint.baseUrl}/${this.endpoint.invoice.deleteInvoice}` +
      `?id=${encodeURIComponent(invoice._id)}`;

    this.api.delete(url).subscribe({
      next: () => {
        this.invoices.update((list) => list.filter((i) => i._id !== invoice._id));
        toast.success('Invoice deleted.');
      },
      error: () => toast.error('Unable to delete invoice. Please try again.'),
    });
  }
}
