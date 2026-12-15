import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideEye, LucideFileDown, LucidePlus, LucideX } from '@lucide/angular';

type TaxMode = 'igst' | 'split';

type ProductLine = {
  id: number;
  particulars: string;
  hsn: string;
  partNumber: string;
  quantity: number;
  unit: string;
  rate: number;
  gst: number;
};

type BillNote = {
  id: number;
  text: string;
  enabled: boolean;
};

@Component({
  imports: [FormsModule, LucideEye, LucideFileDown, LucidePlus, LucideX],
  selector: 'app-create-bill',
  templateUrl: './create-bill.html',
})
export class CreateBill {
  protected invoiceNumber = 'INV-2026-053';
  protected invoiceDate = this.getToday();
  protected orderNumber = '';
  protected orderDate = '';
  protected eWayBillNumber = '';
  protected transporter = '';
  protected destination = '';
  protected lrNumber = '';

  protected buyerName = '';
  protected contactPerson = '';
  protected buyerAddress = '';
  protected buyerGstin = '';
  protected buyerPan = '';
  protected buyerState = '';
  protected buyerPhone = '';

  protected products: ProductLine[] = [this.createProduct(1)];
  protected courierCharges = 0;
  protected taxMode: TaxMode = 'igst';
  protected notes: BillNote[] = [
    { id: 1, text: 'Goods once sold will not be taken back', enabled: true },
    { id: 2, text: 'Interest will be charged after 15 days @24% per annum from date of dispatch', enabled: true },
    { id: 3, text: 'Warranty does not cover burning due to electrical faults or misuse.', enabled: true },
    { id: 4, text: 'All disputes subject to Udaipur Jurisdiction.', enabled: true },
  ];
  protected showPreview = false;
  protected pdfNotice = '';

  private nextProductId = 2;
  private nextNoteId = 5;
  private readonly currencyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  });

  protected get grossTotal(): number {
    return this.products.reduce((total, product) => total + this.lineAmount(product), 0);
  }

  protected get safeCourierCharges(): number {
    return this.nonNegative(this.courierCharges);
  }

  protected get taxableAmount(): number {
    return this.grossTotal + this.safeCourierCharges;
  }

  protected get taxTotal(): number {
    const productTax = this.products.reduce(
      (total, product) => total + (this.lineAmount(product) * this.nonNegative(product.gst, 100)) / 100,
      0,
    );

    return productTax + (this.safeCourierCharges * 18) / 100;
  }

  protected get finalAmount(): number {
    return this.taxableAmount + this.taxTotal;
  }

  protected formatAmount(amount: number): string {
    return this.currencyFormatter.format(amount);
  }

  protected lineAmount(product: ProductLine): number {
    return this.nonNegative(product.quantity) * this.nonNegative(product.rate);
  }

  protected addProduct(): void {
    this.products = [...this.products, this.createProduct(this.nextProductId++)];
  }

  protected removeProduct(id: number): void {
    if (this.products.length > 1) {
      this.products = this.products.filter((product) => product.id !== id);
    }
  }

  protected addNote(): void {
    this.notes = [
      ...this.notes,
      { id: this.nextNoteId++, text: 'Additional note', enabled: true },
    ];
  }

  protected openPreview(): void {
    this.pdfNotice = '';
    this.showPreview = true;
  }

  protected generatePdf(): void {
    this.pdfNotice = 'PDF export is not connected yet. Use Preview to review the bill.';
  }

  private createProduct(id: number): ProductLine {
    return {
      id,
      particulars: '',
      hsn: '',
      partNumber: '',
      quantity: 1,
      unit: 'Nos.',
      rate: 0,
      gst: 18,
    };
  }

  private getToday(): string {
    const date = new Date();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${date.getFullYear()}-${month}-${day}`;
  }

  private nonNegative(value: number, max = Number.MAX_SAFE_INTEGER): number {
    const numericValue = Number(value);

    return Number.isFinite(numericValue) ? Math.min(Math.max(numericValue, 0), max) : 0;
  }
}
