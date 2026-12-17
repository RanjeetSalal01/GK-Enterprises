import { Component, OnDestroy, inject, signal } from '@angular/core';
import { Subscription, finalize } from 'rxjs';
import { Router, RouterLink } from '@angular/router';
import { LucideEdit, LucidePlus, LucideSearch, LucideTrash2 } from '@lucide/angular';
import { toast } from 'ngx-sonner';
import { ApiEndpoint } from '../../../core/config/api-endpoint';
import { Api } from '../../../core/services/api';

interface Customer {
  _id: number | string;
  name: string;
  phone: string;
  email: string;
  gstin: string;
  pan: string;
  address: string;
  state: string;
  contactPerson: string;
}

@Component({
  imports: [RouterLink, LucideEdit, LucidePlus, LucideSearch, LucideTrash2],
  selector: 'app-customer-list',
  templateUrl: './customer-list.html',
})
export class CustomerList implements OnDestroy {
  api = inject(Api);
  endpoint = inject(ApiEndpoint);
  router = inject(Router);

  pageSize = 25;
  page = 1;
  hasMore = true;
  request?: Subscription;
  timer?: ReturnType<typeof setTimeout>;

  customers = signal<Customer[]>([]);
  search = signal('');
  isLoading = signal(false);
  loadError = signal(false);

  constructor() {
    this.loadCustomers();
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
      this.loadCustomers(true);
    }, 300);
  }

  onScroll(el: HTMLElement): void {
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 100) {
      this.loadCustomers();
    }
  }

  loadCustomers(reset = false): void {
    if (reset) {
      this.request?.unsubscribe();
      this.customers.set([]);
      this.page = 1;
      this.hasMore = true;
    }
    if (this.isLoading() || !this.hasMore) return;

    this.isLoading.set(true);
    this.loadError.set(false);

    const url =
      `${this.endpoint.baseUrl}/${this.endpoint.customer.getCustomers}` +
      `?page=${this.page}&pageSize=${this.pageSize}&search=${encodeURIComponent(this.search())}`;

    this.request = this.api
      .get<{ data: Customer[] }>(url)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: ({ data }) => {
          this.customers.update((list) => [...list, ...data]);
          this.page++;
          this.hasMore = data.length === this.pageSize;
        },
        error: () => {
          this.loadError.set(true);
          toast.error('Unable to load customers. Please try again.');
        },
      });
  }

  editCustomer(customer: Customer): void {
    this.router.navigate(['/customer/edit', customer._id], { state: { customer } });
  }

  removeCustomer(customer: Customer): void {
    if (!confirm(`Delete "${customer.name}"?`)) return;

    const url =
      `${this.endpoint.baseUrl}/${this.endpoint.customer.deleteCustomer}` +
      `?id=${encodeURIComponent(String(customer._id))}`;

    this.api.delete(url).subscribe({
      next: () => {
        this.customers.update((list) => list.filter((c) => c._id !== customer._id));
        toast.success('Customer deleted.');
      },
      error: () => toast.error('Unable to delete customer. Please try again.'),
    });
  }
}