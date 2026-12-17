import { Component, signal } from '@angular/core';
import { applyEach, form, FormField, max, min, pattern, required } from '@angular/forms/signals';

import { NgOptionTemplateDirective, NgSelectComponent } from '@ng-select/ng-select';

import {
  LucideCalendarDays,
  LucideEye,
  LucideFileDown,
  LucidePlus,
  LucideX,
} from '@lucide/angular';

type TaxMode = 'igst' | 'split';

interface BuyerOption {
  id: string;
  name: string;
  contactPerson: string;
  address: string;
  gstin: string;
  pan: string;
  state: string;
  phone: string;
}

interface ProductOption {
  id: string;
  name: string;
  hsn: string;
  partNumber: string;
  unit: string;
  rate: number;
  gst: number;
}

interface BillProduct {
  id: number;
  productId: string | null;
  particulars: string;
  hsn: string;
  partNumber: string;
  quantity: number;
  unit: string;
  rate: number;
  gst: number;
}

interface BillNote {
  id: number;
  text: string;
  enabled: boolean;
}

interface BillFormModel {
  invoiceNumber: string;
  invoiceDate: string;
  buyerOrderNumber: string;
  orderDate: string;
  eWayBillNumber: string;
  transporterName: string;
  destination: string;
  lrNumber: string;

  buyerId: string | null;
  buyerName: string;
  contactPerson: string;
  buyerAddress: string;
  buyerGstin: string;
  buyerPan: string;
  buyerState: string;
  buyerPhone: string;

  products: BillProduct[];

  courierCharges: number;
  taxMode: TaxMode;
  notes: BillNote[];
}

@Component({
  selector: 'app-create-bill',
  imports: [
    FormField,
    NgSelectComponent,
    NgOptionTemplateDirective,
    LucideCalendarDays,
    LucideEye,
    LucideFileDown,
    LucideX,
  ],
  templateUrl: './create-bill.html',
})
export class CreateBill {
  buyers: BuyerOption[] = [
    {
      id: 'BUY-001',
      name: 'Shree Electricals',
      contactPerson: 'Rahul Sharma',
      address: '12, Main Market, Jaipur, Rajasthan',
      gstin: '08ABCDE1234F1Z5',
      pan: 'ABCDE1234F',
      state: 'Rajasthan',
      phone: '9876543210',
    },
    {
      id: 'BUY-002',
      name: 'Amit Traders',
      contactPerson: 'Amit Singh',
      address: '45, MG Road, Udaipur, Rajasthan',
      gstin: '08FGHIJ5678K1Z2',
      pan: 'FGHIJ5678K',
      state: 'Rajasthan',
      phone: '9876501234',
    },
    {
      id: 'BUY-003',
      name: 'Delhi Hardware Store',
      contactPerson: 'Vikas Kumar',
      address: '22, Chandni Chowk, Delhi',
      gstin: '07KLMNO1234P1Z6',
      pan: 'KLMNO1234P',
      state: 'Delhi',
      phone: '9876512345',
    },
  ];

  productCatalog: ProductOption[] = [
    {
      id: 'PROD-001',
      name: 'Electrical Wire 1.5mm',
      hsn: '854449',
      partNumber: 'EW-150',
      unit: 'Roll',
      rate: 1200,
      gst: 18,
    },
    {
      id: 'PROD-002',
      name: 'LED Bulb 12W',
      hsn: '853950',
      partNumber: 'LED-012',
      unit: 'Nos.',
      rate: 150,
      gst: 12,
    },
    {
      id: 'PROD-003',
      name: 'Switch Board',
      hsn: '853650',
      partNumber: 'SB-001',
      unit: 'Nos.',
      rate: 250,
      gst: 18,
    },
    {
      id: 'PROD-004',
      name: 'Copper Cable',
      hsn: '854449',
      partNumber: 'CC-100',
      unit: 'Meter',
      rate: 85,
      gst: 18,
    },
  ];

  billModel = signal<BillFormModel>({
    invoiceNumber: 'INV-2026-053',
    invoiceDate: this.getToday(),
    buyerOrderNumber: '',
    orderDate: '',
    eWayBillNumber: '',
    transporterName: '',
    destination: '',
    lrNumber: '',

    buyerId: null,
    buyerName: '',
    contactPerson: '',
    buyerAddress: '',
    buyerGstin: '',
    buyerPan: '',
    buyerState: '',
    buyerPhone: '',

    products: [this.createProduct(1)],

    courierCharges: 0,
    taxMode: 'igst',

    notes: [
      {
        id: 1,
        text: 'Goods once sold will not be taken back',
        enabled: true,
      },
      {
        id: 2,
        text: 'Interest will be charged after 15 days @24% per annum from date of dispatch',
        enabled: true,
      },
      {
        id: 3,
        text: 'Warranty does not cover burning due to electrical faults or misuse.',
        enabled: true,
      },
      {
        id: 4,
        text: 'All disputes subject to Udaipur Jurisdiction.',
        enabled: true,
      },
    ],
  });

  billForm = form(this.billModel, (path) => {
    // Invoice details
    required(path.invoiceDate, {
      message: 'Invoice date is required',
    });

    required(path.buyerOrderNumber, {
      message: 'Buyer order number is required',
    });

    required(path.orderDate, {
      message: 'Order date is required',
    });

    required(path.eWayBillNumber, {
      message: 'E-Way bill number is required',
    });

    required(path.transporterName, {
      message: 'Transporter name is required',
    });

    required(path.destination, {
      message: 'Destination is required',
    });

    // Buyer details
    required(path.buyerId, {
      message: 'Please select a buyer',
    });

    required(path.buyerName, {
      message: 'Buyer name is required',
    });

    required(path.contactPerson, {
      message: 'Contact person is required',
    });

    required(path.buyerAddress, {
      message: 'Buyer address is required',
    });

    required(path.buyerPhone, {
      message: 'Phone number is required',
    });

    pattern(path.buyerPhone, /^[6-9]\d{9}$/, {
      message: 'Enter a valid 10-digit mobile number',
    });

    required(path.buyerGstin, {
      message: 'GSTIN is required',
    });

    pattern(path.buyerGstin, /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, {
      message: 'Enter a valid 15-character GSTIN',
    });

    required(path.buyerPan, {
      message: 'PAN number is required',
    });

    pattern(path.buyerPan, /^[A-Z]{5}\d{4}[A-Z]$/, {
      message: 'Enter a valid PAN number (e.g. ABCDE1234F)',
    });

    required(path.buyerState, {
      message: 'Buyer state is required',
    });

    // Product validation for every product, including newly added items
    applyEach(path.products, (product) => {
      required(product.productId, {
        message: 'Please select a product',
      });

      required(product.particulars, {
        message: 'Product particulars are required',
      });

      required(product.hsn, {
        message: 'HSN/SAC is required',
      });

      min(product.quantity, 0.001, {
        message: 'Quantity must be greater than zero',
      });

      required(product.unit, {
        message: 'Unit is required',
      });

      min(product.rate, 0, {
        message: 'Rate cannot be negative',
      });

      min(product.gst, 0, {
        message: 'GST cannot be negative',
      });

      max(product.gst, 100, {
        message: 'GST cannot exceed 100%',
      });
    });

    // Courier charges are optional, but cannot be negative
    min(path.courierCharges, 0, {
      message: 'Courier charges cannot be negative',
    });
  });

  showPreview = signal(false);
  pdfNotice = signal('');
  hasSubmitted = signal(false);

  nextProductId = 2;

  currencyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  });

  onBuyerSelected(buyer: BuyerOption | null | undefined, select: NgSelectComponent): void {
    select.blur();

    this.billModel.update((model) => ({
      ...model,

      buyerId: buyer?.id ?? null,
      buyerName: buyer?.name ?? '',
      contactPerson: buyer?.contactPerson ?? '',
      buyerAddress: buyer?.address ?? '',
      buyerGstin: buyer?.gstin ?? '',
      buyerPan: buyer?.pan ?? '',
      buyerState: buyer?.state ?? '',
      buyerPhone: buyer?.phone ?? '',
    }));
  }

  openDatePicker(event: MouseEvent): void {
    const input = event.currentTarget;
    if (input instanceof HTMLInputElement && typeof input.showPicker === 'function') {
      input.showPicker();
    }
  }

  onProductSelected(
    selectedProduct: ProductOption | null | undefined,
    productIndex: number,
    select: NgSelectComponent,
  ): void {
    select.blur();

    this.billModel.update((model) => ({
      ...model,

      products: model.products.map((line, index) => {
        if (index !== productIndex) {
          return line;
        }

        return {
          ...line,
          productId: selectedProduct?.id ?? null,
          particulars: selectedProduct?.name ?? '',
          hsn: selectedProduct?.hsn ?? '',
          partNumber: selectedProduct?.partNumber ?? '',
          unit: selectedProduct?.unit ?? '',
          rate: selectedProduct?.rate ?? 0,
          gst: selectedProduct?.gst ?? 0,
        };
      }),
    }));
  }

  setTaxMode(mode: TaxMode): void {
    this.billModel.update((model) => ({
      ...model,
      taxMode: mode,
    }));
  }

  //product management
  addProduct(): void {
    const newProduct = this.createProduct(this.nextProductId++);

    this.billModel.update((model) => ({
      ...model,
      products: [...model.products, newProduct],
    }));
  }

  removeProduct(productId: number): void {
    this.billModel.update((model) => {
      if (model.products.length <= 1) {
        return model;
      }

      return {
        ...model,
        products: model.products.filter((product) => product.id !== productId),
      };
    });
  }

  
  fieldErrors(field: any): string[] {
    if (!this.hasSubmitted()) {
      return [];
    }

    return field()
      .errors()
      .map((error: { message?: string }) => error.message ?? 'Invalid value');
  }

  // billing calculations
  get grossTotal(): number {
    return this.billModel().products.reduce(
      (total, product) => total + this.lineAmount(product),
      0,
    );
  }

  get safeCourierCharges(): number {
    return this.nonNegative(this.billModel().courierCharges);
  }

  get taxableAmount(): number {
    return this.grossTotal + this.safeCourierCharges;
  }

  get taxTotal(): number {
    const productTax = this.billModel().products.reduce(
      (total, product) =>
        total + (this.lineAmount(product) * this.nonNegative(product.gst, 100)) / 100,
      0,
    );

    // Courier GST currently assumed to be 18%
    const courierTax = (this.safeCourierCharges * 18) / 100;

    return productTax + courierTax;
  }

  get finalAmount(): number {
    return this.taxableAmount + this.taxTotal;
  }

  lineAmount(product: BillProduct): number {
    return this.nonNegative(product.quantity) * this.nonNegative(product.rate);
  }

  formatAmount(amount: number): string {
    return this.currencyFormatter.format(amount);
  }

  // --------------------------------------------------
  // Preview and PDF
  // --------------------------------------------------

  openPreview(): void {
    this.pdfNotice.set('');
    this.showPreview.set(true);
  }

  generatePdf(): void {
    this.hasSubmitted.set(true);

    if (this.billForm().invalid()) {
      this.pdfNotice.set('Please correct all highlighted fields before generating the bill.');
      return;
    }

    this.pdfNotice.set('PDF export is not connected yet. Use Preview to review the bill.');
  }

  // --------------------------------------------------
  // Helpers
  // --------------------------------------------------

  createProduct(id: number): BillProduct {
    return {
      id,
      productId: null,
      particulars: '',
      hsn: '',
      partNumber: '',
      quantity: 1,
      unit: '',
      rate: 0,
      gst: 18,
    };
  }

  getToday(): string {
    const date = new Date();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${date.getFullYear()}-${month}-${day}`;
  }

  nonNegative(value: number, maximum = Number.MAX_SAFE_INTEGER): number {
    const numericValue = Number(value);

    return Number.isFinite(numericValue) ? Math.min(Math.max(numericValue, 0), maximum) : 0;
  }
}
