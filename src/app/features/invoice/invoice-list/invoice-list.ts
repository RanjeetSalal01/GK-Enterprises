import { DatePipe } from '@angular/common';
import { Component, OnDestroy, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import {
  LucideDownload,
  LucideEdit,
  LucideFileDown,
  LucideFileText,
  LucideLoaderCircle,
  LucidePlus,
  LucideSearch,
  LucideTrash2,
} from '@lucide/angular';
import { toast } from 'ngx-sonner';
import { Subscription, finalize } from 'rxjs';
import { ApiEndpoint } from '../../../core/config/api-endpoint';
import { Api } from '../../../core/services/api';
import { SkeletonList } from '../../../shared/components/skeleton/skeleton-list/skeleton-list';
import { Confirm } from '../../../core/services/confirm';
import { Spinner } from '../../../shared/components/spinner/spinner';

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
    LucideLoaderCircle,
    LucidePlus,
    LucideSearch,
    LucideTrash2,
    SkeletonList,
    Spinner
  ],
  selector: 'app-invoice-list',
  templateUrl: './invoice-list.html',
})
export class InvoiceList implements OnDestroy {
  api = inject(Api);
  confirm = inject(Confirm);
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
  loaded = signal(false);
  loadError = signal(false);
  actionBusy = signal(false);
  actionStatus = signal<string | null>(null);
  actionInvoiceId = signal<string | null>(null);
  actionType = signal<'generate' | 'download' | null>(null);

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
      .pipe(
        finalize(() => {
          this.isLoading.set(false);
          this.loaded.set(true);
        }),
      )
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

  generatePdf(invoice: Invoice): void {
    if (this.actionBusy()) return;

    this.actionBusy.set(true);
    this.actionInvoiceId.set(invoice._id);
    this.actionType.set('generate');
    this.actionStatus.set(`Generating PDF for ${invoice.invoiceNumber}…`);
    const url = `${this.endpoint.baseUrl}/${this.endpoint.invoice.generateInvoicePdf}/${invoice._id}`;
    this.api
      .post(url, {})
      .pipe(finalize(() => this.clearAction()))
      .subscribe({
        next: () => toast.success(`PDF generated for ${invoice.invoiceNumber}.`),
        error: () => toast.error('Unable to generate the invoice PDF. Please try again.'),
      });
  }

  editInvoice(invoice: Invoice): void {
    this.router.navigate(['/invoice/edit', invoice._id]);
  }

  downloadPdf(invoice: Invoice): void {
    if (this.actionBusy()) return;

    this.actionBusy.set(true);
    this.actionInvoiceId.set(invoice._id);
    this.actionType.set('download');
    this.actionStatus.set(`Downloading PDF for ${invoice.invoiceNumber}…`);
    const url = `${this.endpoint.baseUrl}/${this.endpoint.invoice.downloadInvoicePdf}/${invoice._id}`;
    this.api.getBlob(url).subscribe({
      next: (blob) => {
        const filename = `${this.safeFilename(invoice.invoiceNumber)}.pdf`;
        if (Capacitor.isNativePlatform()) {
          this.actionStatus.set(`Preparing ${invoice.invoiceNumber}.pdf to save…`);
          void this.saveAndSharePdf(blob, filename)
            .then(() => toast.info('PDF ready. Choose an app to save or share it.'))
            .catch((error: unknown) => {
              console.error('Unable to save invoice PDF:', error);
              toast.error('Unable to save the invoice PDF. Please try again.');
            })
            .finally(() => this.clearAction());
          return;
        }

        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
        toast.success(`Downloading ${filename}.`);
        this.clearAction();
      },
      error: (error: unknown) => {
        console.error('Download failed:', error);
        toast.error('Unable to download the invoice PDF. Please try again.');
        this.clearAction();
      },
    });
  }

  private async saveAndSharePdf(blob: Blob, filename: string): Promise<void> {
    const data = await this.blobToBase64(blob);
    const { uri } = await Filesystem.writeFile({
      path: filename,
      data,
      directory: Directory.Cache,
    });

    await Share.share({
      title: filename,
      files: [uri],
      dialogTitle: 'Save or share invoice PDF',
    });
  }

  private blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result;
        if (typeof result !== 'string') {
          reject(new Error('Could not read the invoice PDF.'));
          return;
        }
        resolve(result.substring(result.indexOf(',') + 1));
      };
      reader.onerror = () => reject(reader.error ?? new Error('Could not read the invoice PDF.'));
      reader.readAsDataURL(blob);
    });
  }

  private safeFilename(value: string): string {
    return value.replace(/[<>:"/\\|?*\x00-\x1F]/g, '-');
  }

  private clearAction(): void {
    this.actionBusy.set(false);
    this.actionStatus.set(null);
    this.actionInvoiceId.set(null);
    this.actionType.set(null);
  }

  async removeInvoice(invoice: Invoice) {
    const ok = await this.confirm.ask({
      title: 'Delete invoice',
      message: `Delete invoice ${invoice.invoiceNumber}? This cannot be undone.`,
      confirmText: 'Delete',
      danger: true,
    });
    if (!ok) return;

    const url = `${this.endpoint.baseUrl}/${this.endpoint.invoice.deleteInvoice}/${invoice._id}`;

    this.api.delete(url).subscribe({
      next: () => {
        this.invoices.update((list) => list.filter((i) => i._id !== invoice._id));
        toast.success('Invoice deleted.');
      },
      error: () => toast.error('Unable to delete invoice. Please try again.'),
    });
  }
}
