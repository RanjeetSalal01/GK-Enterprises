import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { applyEach, form, FormField, max, min, readonly, required } from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideCalendarDays, LucidePlus, LucideSave } from '@lucide/angular';
import { NgOptionTemplateDirective, NgSelectComponent } from '@ng-select/ng-select';
import { toast } from 'ngx-sonner';
import { finalize, forkJoin, of } from 'rxjs';
import { ApiEndpoint } from '../../../core/config/api-endpoint';
import { Api } from '../../../core/services/api';
import { SkeletonForm } from '../../../shared/components/skeleton/skeleton-form/skeleton-form';

interface Customer {
  _id: string;
  name: string;
  phone: string;
  gstin: string;
  pan: string;
  address: string;
  state: string;
  contactPerson: string;
}

interface Product {
  _id: string;
  name: string;
  hsn: string;
  partNumber: string;
}

interface InvoiceSettings {
  prefix: string;
  financialYear: string;
  invoiceNumber: number;
  padding: number;
}

interface Company {
  invoiceSettings: InvoiceSettings;
  standardNotes: string[];
}

interface SavedInvoice {
  invoiceNumber: string;
  invoiceDate: string;
  buyerOrderNo?: string;
  buyerOrderDate?: string;
  eWayBillNo?: string;
  transporter?: string;
  destination?: string;
  lrNo?: string;
  customer: Customer;
  productInfo: { product: Product; quantity: number; unit: string; rate: number; gst: string }[];
  notes: string[];
  courierCharges: number;
}

// one row of the invoice: a product with its quantity, unit, rate and GST %
interface InvoiceItem {
  productId: string | null;
  quantity: number;
  unit: string;
  rate: number;
  gst: number;
}

interface Note {
  text: string;
  enabled: boolean;
}

const GSTIN_PATTERN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const PAN_PATTERN = /^[A-Z]{5}\d{4}[A-Z]$/;
const UNITS = ['Nos', 'Pcs', 'Kg', 'Gm', 'Ltr', 'Mtr', 'Box', 'Set', 'Pair'];

const emptyItem = (): InvoiceItem => ({
  productId: null,
  quantity: 1,
  unit: 'Nos',
  rate: 0,
  gst: 18,
});

// same format as the server, e.g. INV/2026-27/001
const formatInvoiceNumber = (s: InvoiceSettings) =>
  [s.prefix, s.financialYear, String(s.invoiceNumber).padStart(s.padding, '0')]
    .filter(Boolean)
    .join('/');

// the edited invoice's customer/products may not be in the first 100 loaded
const addMissing = <T extends { _id: string }>(list: T[], extra: T[]) => [
  ...list,
  ...extra.filter((e) => !list.some((l) => l._id === e._id)),
];

@Component({
  selector: 'app-invoice-form',
  imports: [
    CurrencyPipe,
    FormField,
    RouterLink,
    NgSelectComponent,
    NgOptionTemplateDirective,
    LucideCalendarDays,
    LucidePlus,
    LucideSave,
    SkeletonForm
  ],
  templateUrl: './invoice-form.html',
})
export class InvoiceForm {
  api = inject(Api);
  endpoint = inject(ApiEndpoint);
  router = inject(Router);

  idempotencyKey = crypto.randomUUID();
  id = inject(ActivatedRoute).snapshot.paramMap.get('id');
  isEdit = !!this.id;
  units = UNITS;

  customers = signal<Customer[]>([]);
  products = signal<Product[]>([]);

  model = signal({
    invoiceNumber: '',
    invoiceDate: new Date().toLocaleDateString('en-CA'), // YYYY-MM-DD, local time
    buyerOrderNo: '',
    buyerOrderDate: '',
    eWayBillNo: '',
    transporter: '',
    destination: '',
    lrNo: '',
    customerId: null as string | null,
    items: [emptyItem()],
    courierCharges: 0,
    notes: [] as Note[],
  });

  // required: everything except eWayBillNo, lrNo and courierCharges
  invoiceForm = form(this.model, (path) => {
    readonly(path.invoiceNumber);
    required(path.invoiceNumber, { message: 'Invoice number is required.' });
    required(path.invoiceDate, { message: 'Invoice date is required.' });
    required(path.buyerOrderNo, { message: 'Buyer order number is required.' });
    required(path.buyerOrderDate, { message: 'Order date is required.' });
    required(path.transporter, { message: 'Transporter is required.' });
    required(path.destination, { message: 'Destination is required.' });
    required(path.customerId, { message: 'Please select a buyer.' });
    min(path.courierCharges, 0, { message: 'Courier charges cannot be negative.' });

    applyEach(path.items, (item) => {
      required(item.productId, { message: 'Select a product.' });
      required(item.quantity, { message: 'Quantity is required.' });
      min(item.quantity, 0.001, { message: 'Quantity must be greater than zero.' });
      required(item.unit, { message: 'Select a unit.' });
      required(item.rate, { message: 'Rate is required.' });
      min(item.rate, 0.01, { message: 'Rate must be greater than zero.' });
      required(item.gst, { message: 'GST is required.' });
      min(item.gst, 0, { message: 'GST cannot be negative.' });
      max(item.gst, 100, { message: 'GST cannot exceed 100%.' });
    });
  });

  buyer = computed(() => this.customers().find((c) => c._id === this.model().customerId));
  subtotal = computed(() => this.model().items.reduce((sum, item) => sum + this.amount(item), 0));

  // the buyer's GSTIN and PAN come from the customer record, so they are checked here
  buyerError = computed(() => {
    const buyer = this.buyer();
    if (!buyer) return '';
    if (!GSTIN_PATTERN.test(buyer.gstin ?? ''))
      return 'This customer’s GSTIN is missing or invalid.';
    // if (!PAN_PATTERN.test(buyer.pan ?? '')) return 'This customer’s PAN is missing or invalid.';
    return '';
  });

  isLoading = signal(false);
  isSaving = signal(false);
  loadError = signal(false);
  hasSubmitted = signal(false);

  constructor() {
    this.load();
  }

  load(): void {
    this.isLoading.set(true);
    this.loadError.set(false);

    const base = this.endpoint.baseUrl;

    forkJoin({
      customers: this.api.get<{ data: Customer[] }>(
        `${base}/${this.endpoint.customer.getCustomers}?pageSize=100`,
      ),
      products: this.api.get<{ data: Product[] }>(
        `${base}/${this.endpoint.product.getProducts}?pageSize=100`,
      ),
      company: this.api.get<{ data: Company }>(`${base}/${this.endpoint.company.getCompany}`),
      invoice: this.id
        ? this.api.get<{ data: SavedInvoice }>(
            `${base}/${this.endpoint.invoice.getInvoiceById}/${this.id}`,
          )
        : of(null),
    })
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: ({ customers, products, company, invoice }) => {
          const saved = invoice?.data;
          const notes = this.buildNotes(company.data.standardNotes, saved?.notes);

          this.customers.set(addMissing(customers.data, saved ? [saved.customer] : []));
          this.products.set(
            addMissing(products.data, saved?.productInfo.map((i) => i.product) ?? []),
          );

          this.model.set(
            saved
              ? this.fromInvoice(saved, notes)
              : {
                  ...this.model(),
                  invoiceNumber: formatInvoiceNumber(company.data.invoiceSettings),
                  notes,
                },
          );
        },
        error: () => {
          this.loadError.set(true);
          toast.error('Unable to load invoice data. Please try again.');
        },
      });
  }

  // company notes, all ticked for a new invoice; on edit only the saved ones are ticked
  buildNotes(companyNotes: string[] = [], savedNotes?: string[]): Note[] {
    console.log([...new Set([...companyNotes, ...(savedNotes ?? [])])])
    return [...new Set([...companyNotes, ...(savedNotes ?? [])])].map((text) => ({
      text,
      enabled: savedNotes ? savedNotes.includes(text) : true,
    }));
  }

  fromInvoice(saved: SavedInvoice, notes: Note[]) {
    return {
      invoiceNumber: saved.invoiceNumber,
      invoiceDate: saved.invoiceDate.slice(0, 10),
      buyerOrderNo: saved.buyerOrderNo ?? '',
      buyerOrderDate: saved.buyerOrderDate?.slice(0, 10) ?? '',
      eWayBillNo: saved.eWayBillNo ?? '',
      transporter: saved.transporter ?? '',
      destination: saved.destination ?? '',
      lrNo: saved.lrNo ?? '',
      customerId: saved.customer._id,
      items: saved.productInfo.map((i) => ({
        productId: i.product._id,
        quantity: i.quantity,
        unit: i.unit,
        rate: i.rate,
        gst: Number(i.gst),
      })),
      courierCharges: saved.courierCharges,
      notes,
    };
  }

  // first error message of a field, shown only after the first save attempt
  error(field: () => { errors(): { message?: string }[] }): string {
    return this.hasSubmitted() ? (field().errors()[0]?.message ?? '') : '';
  }

  productOf(item: InvoiceItem): Product | undefined {
    return this.products().find((p) => p._id === item.productId);
  }

  amount(item: InvoiceItem): number {
    return (Number(item.quantity) || 0) * (Number(item.rate) || 0);
  }

  addItem(): void {
    this.model.update((model) => ({ ...model, items: [...model.items, emptyItem()] }));
  }

  removeItem(index: number): void {
    this.model.update((model) => ({ ...model, items: model.items.filter((_, i) => i !== index) }));
  }

  openDatePicker(event: MouseEvent): void {
    (event.currentTarget as HTMLInputElement).showPicker?.();
  }

  save(event: Event): void {
    event.preventDefault();
    this.hasSubmitted.set(true);
    if (this.isSaving()) return;

    if (this.invoiceForm().invalid() || this.buyerError()) {
      toast.error('Please correct the highlighted fields.');
      return;
    }

    const model = this.model();
    const payload = {
      _id: this.id ?? undefined, // only set when editing
      customer: model.customerId,
      invoiceDate: model.invoiceDate,
      buyerOrderNo: model.buyerOrderNo,
      buyerOrderDate: model.buyerOrderDate,
      eWayBillNo: model.eWayBillNo,
      transporter: model.transporter,
      destination: model.destination,
      lrNo: model.lrNo,
      productInfo: model.items.map((item) => ({
        product: item.productId,
        quantity: item.quantity,
        rate: item.rate,
        unit: item.unit,
        gst: String(item.gst),
      })),
      notes: model.notes.filter((n) => n.enabled).map((n) => n.text),
      courierCharges: model.courierCharges || 0,
    };

    this.isSaving.set(true);
    const url = `${this.endpoint.baseUrl}/${this.endpoint.invoice.createAndUpdateInvoice}`;

    this.api
      .postWithHeaders(url, payload, { headers: { 'Idempotency-Key': this.idempotencyKey } })
      .pipe(finalize(() => this.isSaving.set(false)))
      .subscribe({
        next: () => {
          toast.success(this.isEdit ? 'Invoice updated.' : 'Invoice generated.');
          this.router.navigate(['/invoice']);
        },
        error: (err) =>
          toast.error(err?.error.error ?? 'Unable to save invoice. Please try again.'),
      });
  }
}
