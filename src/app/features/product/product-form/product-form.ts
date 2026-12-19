import { Component, inject, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideArrowLeft, LucideSave } from '@lucide/angular';
import { toast } from 'ngx-sonner';
import { finalize } from 'rxjs';
import { ApiEndpoint } from '../../../core/config/api-endpoint';
import { Api } from '../../../core/services/api';

interface Product {
  _id: string;
  name: string;
  hsn: string;
  partNumber: string;
}

@Component({
  imports: [FormField, RouterLink, LucideArrowLeft, LucideSave],
  selector: 'app-product-form',
  templateUrl: './product-form.html',
})
export class ProductForm {
  api = inject(Api);
  endpoint = inject(ApiEndpoint);
  router = inject(Router);

  id = inject(ActivatedRoute).snapshot.paramMap.get('id');
  isEdit = !!this.id;

  model = signal({ name: '', hsn: '', partNumber: '' });
  productForm = form(this.model, (path) => {
    required(path.name);
    required(path.hsn);
    // required(path.partNumber);
  });

  isLoading = signal(false);
  isSaving = signal(false);
  loadError = signal(false);
  hasSubmitted = signal(false);

  constructor() {
    if (this.id) this.loadProduct();
  }

  loadProduct(): void {
    this.isLoading.set(true);
    this.loadError.set(false);

    const url = `${this.endpoint.baseUrl}/${this.endpoint.product.getProductById}/${this.id}`;

    this.api
      .get<{ data: Product }>(url)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: ({ data }) =>
          this.model.set({
            name: data.name ?? '',
            hsn: data.hsn ?? '',
            partNumber: data.partNumber ?? '',
          }),
        error: () => {
          this.loadError.set(true);
          toast.error('Unable to load product details. Please try again.');
        },
      });
  }

  saveProduct(event: Event): void {
    event.preventDefault();
    this.hasSubmitted.set(true);
    if (this.isSaving()) return;

    const { name, hsn, partNumber } = this.model();
    this.model.set({ name: name.trim(), hsn: hsn.trim(), partNumber: partNumber.trim() });

    if (this.productForm().invalid()) {
      toast.error('Please fill in all product fields.');
      return;
    }

    this.isSaving.set(true);
    const url = `${this.endpoint.baseUrl}/${this.endpoint.product.createOrUpdateProduct}`;

    this.api.post(url, { id: this.id, ...this.model() }).subscribe({
      next: () => {
        toast.success(this.isEdit ? 'Product updated.' : 'Product created.');
        this.router.navigate(['/product']);
      },
      error: () => {
        this.isSaving.set(false);
        toast.error('Unable to save product. Please try again.');
      },
    });
  }
}
