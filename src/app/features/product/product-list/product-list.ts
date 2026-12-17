import { Component, OnDestroy, inject, signal } from '@angular/core';
import { Subscription, finalize } from 'rxjs';
import { Router, RouterLink } from '@angular/router';
import { LucideEdit, LucidePackage, LucidePlus, LucideSearch, LucideTrash2 } from '@lucide/angular';
import { toast } from 'ngx-sonner';
import { ApiEndpoint } from '../../../core/config/api-endpoint';
import { Api } from '../../../core/services/api';

interface Product {
  _id: string;
  name: string;
  hsn: string;
  partNumber: string;
}

@Component({
  imports: [RouterLink, LucideEdit, LucidePackage, LucidePlus, LucideSearch, LucideTrash2],
  selector: 'app-product-list',
  templateUrl: './product-list.html',
})
export class ProductList implements OnDestroy {
  api = inject(Api);
  endpoint = inject(ApiEndpoint);
  router = inject(Router);

  pageSize = 20;
  page = 1;
  hasMore = true;
  request?: Subscription;
  searchTimer?: ReturnType<typeof setTimeout>;

  products = signal<Product[]>([]);
  search = signal('');
  isLoading = signal(false);
  loadError = signal(false);

  constructor() {
    this.loadProducts();
  }

  ngOnDestroy(): void {
    clearTimeout(this.searchTimer);
    this.request?.unsubscribe();
  }

  protected onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value.trim();
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.applySearch(value), 900);
  }

  protected onScroll(el: HTMLElement): void {
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 100) {
      this.loadProducts();
    }
  }

  applySearch(value: string): void {
    if (value === this.search()) return;

    this.request?.unsubscribe();
    this.search.set(value);
    this.products.set([]);
    this.page = 1;
    this.hasMore = true;
    this.loadProducts();
  }

  protected loadProducts(): void {
    if (this.isLoading() || !this.hasMore) return;

    this.isLoading.set(true);
    this.loadError.set(false);

    const url =
      `${this.endpoint.baseUrl}/${this.endpoint.product.getProducts}` +
      `?page=${this.page}&pageSize=${this.pageSize}&search=${encodeURIComponent(this.search())}`;

    this.request = this.api
      .get<{ data: Product[] }>(url)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: ({ data }) => {
          if (!Array.isArray(data))
            return this.fail('The products response has an unexpected format.');
          this.products.update((list) => [...list, ...data]);
          this.page++;
          this.hasMore = data.length === this.pageSize;
        },
        error: () => this.fail('Unable to load products. Please try again.'),
      });
  }

  fail(message: string): void {
    this.loadError.set(true);
    toast.error(message);
  }

  protected editProduct(product: Product): void {
    this.router.navigate(['/product/edit', product._id]);
  }

  protected removeProduct(product: Product): void {
    if (!confirm(`Delete "${product.name}"?`)) return;

    const url =
      `${this.endpoint.baseUrl}/${this.endpoint.product.deleteProduct}` +
      `?id=${encodeURIComponent(product._id)}`;

    this.api.delete(url).subscribe({
      next: () => {
        this.products.update((list) => list.filter((p) => p._id !== product._id));
        toast.success('Product deleted.');
      },
      error: () => toast.error('Unable to delete product. Please try again.'),
    });
  }
}
