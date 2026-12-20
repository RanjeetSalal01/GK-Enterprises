import { Component, inject, signal } from '@angular/core';
import { form, FormField, pattern, required } from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideArrowLeft, LucideSave } from '@lucide/angular';
import { toast } from 'ngx-sonner';
import { finalize } from 'rxjs';
import { ApiEndpoint } from '../../../core/config/api-endpoint';
import { Api } from '../../../core/services/api';

interface Customer {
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
  imports: [FormField, RouterLink, LucideArrowLeft, LucideSave],
  selector: 'app-customer-form',
  templateUrl: './customer-form.html',
})
export class CustomerForm {
  api = inject(Api);
  endpoint = inject(ApiEndpoint);
  router = inject(Router);

  id = inject(ActivatedRoute).snapshot.paramMap.get('id');
  isEdit = !!this.id;

  model = signal<Customer>({
    name: '',
    phone: '',
    email: '',
    gstin: '',
    pan: '',
    address: '',
    state: '',
    contactPerson: '',
  });

  customerForm = form(this.model, (path) => {
    required(path.name);
    required(path.contactPerson);
    // required(path.phone);
    // pattern(path.phone, /^[6-9]\d{9}$/);
    // required(path.email);
    // pattern(path.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    required(path.gstin);
    pattern(path.gstin, /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/);
    // required(path.pan);
    // pattern(path.pan, /^[A-Z]{5}\d{4}[A-Z]$/);
    required(path.state);
    required(path.address);
  });

  isLoading = signal(false);
  isSaving = signal(false);
  loadError = signal(false);
  hasSubmitted = signal(false);

  constructor() {
    if (this.id) this.loadCustomer();
  }

  loadCustomer(): void {
    this.isLoading.set(true);
    this.loadError.set(false);

    const url = `${this.endpoint.baseUrl}/${this.endpoint.customer.getCustomerById}/${this.id}`;

    this.api
      .get<{ data: Customer }>(url)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: ({ data }) =>
          this.model.set({
            name: data.name ?? '',
            phone: data.phone ?? '',
            email: data.email ?? '',
            gstin: data.gstin ?? '',
            pan: data.pan ?? '',
            address: data.address ?? '',
            state: data.state ?? '',
            contactPerson: data.contactPerson ?? '',
          }),
        error: () => {
          this.loadError.set(true);
          toast.error('Unable to load customer details. Please try again.');
        },
      });
  }

  saveCustomer(event: Event): void {
    event.preventDefault();
    this.hasSubmitted.set(true);
    if (this.isSaving()) return;

    this.model.update((c) => ({
      name: c.name.trim(),
      phone: c.phone.trim(),
      email: c.email.trim(),
      gstin: c.gstin.trim().toUpperCase(),
      pan: c.pan.trim().toUpperCase(),
      address: c.address.trim(),
      state: c.state.trim(),
      contactPerson: c.contactPerson.trim(),
    }));

    if (this.customerForm().invalid()) {
      toast.error('Please correct the customer details.');
      return;
    }

    this.isSaving.set(true);
    const url = `${this.endpoint.baseUrl}/${this.endpoint.customer.createOrUpdateCustomer}`;

    this.api.post(url, { _id: this.id, ...this.model() }).subscribe({
      next: () => {
        toast.success(this.isEdit ? 'Customer updated.' : 'Customer created.');
        this.router.navigate(['/customer']);
      },
      error: () => {
        this.isSaving.set(false);
        toast.error('Unable to save customer. Please try again.');
      },
    });
  }
}