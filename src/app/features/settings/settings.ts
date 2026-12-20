import { CommonModule } from '@angular/common';
import { Component, inject, signal, OnInit } from '@angular/core';
import { form, FormField, max, min, pattern, required } from '@angular/forms/signals';
import { LucideArrowLeft, LucideEdit, LucidePlus, LucideX } from '@lucide/angular';
import { toast } from 'ngx-sonner';
import { ApiEndpoint } from '../../core/config/api-endpoint';
import { Api } from '../../core/services/api';
import { finalize } from 'rxjs';
import { SkeletonForm } from '../../shared/components/skeleton/skeleton-form/skeleton-form';

interface StandardNote {
  id: number;
  text: string;
}

interface SettingsModel {
  company: {
    name: string;
    description: string;
    address: string;
    gstin: string;
    pan: string;
    state: string;
    jurisdictionCity: string;
  };
  bank: {
    name: string;
    accountNumber: string;
    branch: string;
    ifsc: string;
  };
  invoiceSettings: {
    prefix: string;
    financialYear: string;
    nextNumber: number;
    padding: number;
  };
  notes: StandardNote[];
}

@Component({
  imports: [FormField, CommonModule, LucideX, LucidePlus, LucideEdit, LucideArrowLeft, SkeletonForm],
  selector: 'app-settings',
  templateUrl: './settings.html',
})
export class Settings implements OnInit {
  apiEndpoint = inject(ApiEndpoint);
  apiService = inject(Api);

  isEdit = signal(false);
  isLoading = signal(false);

  // Main form data
  settingsModel = signal<SettingsModel>({
    company: {
      name: '',
      description: '',
      address: '',
      gstin: '',
      pan: '',
      state: '',
      jurisdictionCity: '',
    },

    bank: {
      name: '',
      accountNumber: '',
      branch: '',
      ifsc: '',
    },

    invoiceSettings: {
      prefix: 'INV',
      financialYear: '0',
      nextNumber: 0,
      padding: 0,
    },

    notes: [],
  });

  // Signal Form
  settingsForm = form(this.settingsModel, (model) => {
    pattern(model.company.gstin, /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/);
    pattern(model.company.pan, /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/);
    required(model.invoiceSettings.prefix);
    required(model.invoiceSettings.financialYear);
    min(model.invoiceSettings.nextNumber, 1);
    min(model.invoiceSettings.padding, 1);
    max(model.invoiceSettings.padding, 5);
  });

  // UI state
  isEditingInvoiceNumber = false;
  noteError: number | null = null;

  ngOnInit(): void {
    // Fetch settings from API and update the settingsModel
    this.getCompanyInfo();
  }

  getCompanyInfo(): void {
    this.isLoading.set(true);
    try {
      let url = `${this.apiEndpoint.baseUrl}/${this.apiEndpoint.company.getCompany}`;

      this.apiService.get(url)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (response: any) => {
          // Assuming the response is in the correct format
          this.settingsModel.set(this.transformResponse(response.data));
          console.log(this.settingsForm().value());
        },
        error: (error) => {
          this.settingsForm().reset();
        },
      });
    } catch (error) {
      console.error('Error fetching company info:', error);
      return;
    }
  }

  addNote(): void {
    const notes = this.settingsModel().notes;

    // Validate the last note before adding another
    if (notes.length > 0) {
      const lastNote = notes[notes.length - 1];
      console.log('Last note:', lastNote);

      if (!lastNote.text.trim()) {
        this.noteError = lastNote.id;
        return;
      }
    }

    this.noteError = null;

    this.settingsModel.update((settings) => ({
      ...settings,
      notes: [
        ...settings.notes,
        {
          id: notes.length + 1,
          text: '',
        },
      ],
    }));
  }

  onNoteChange(id: number, value: string): void {
    if (this.noteError === id && value.trim()) {
      this.noteError = null;
    }
  }

  removeNote(id: number): void {
    this.settingsModel.update((settings) => ({
      ...settings,
      notes: settings.notes.filter((note) => note.id !== id),
    }));

    if (this.noteError === id) {
      this.noteError = null;
    }
  }

  invoiceNumberPreview() {
    const { prefix, financialYear, nextNumber, padding } = this.settingsModel().invoiceSettings;

    return `${prefix}/${financialYear}/${String(nextNumber || 0).padStart(padding || 0, '0')}`;
  }

  saveSettings(event: Event): void {
    event.preventDefault();

    const settings = this.settingsModel();

    try {
      let url = `${this.apiEndpoint.baseUrl}/${this.apiEndpoint.company.updateCompany}`;

      let payload = this.transformPayload(settings);

      this.apiService.put(url, payload).subscribe({
        next: (response) => {
          toast.success('Settings saved successfully.');
          this.isEdit.set(false);
        },
        error: (error) => {
          toast.error('Error saving settings. Please try again.');
        },
      });
    } catch (error) {
      console.error('Error saving settings:', error);
      return;
    }
  }

  transformPayload(info: SettingsModel) {
    return {
      name: info.company.name.trim(),
      businessDescription: info.company.description.trim(),
      address: info.company.address.trim(),
      gstin: info.company.gstin.trim().toUpperCase(),
      pan: info.company.pan.trim().toUpperCase(),
      stateCode: info.company.state.trim(),
      city: info.company.jurisdictionCity.trim(),

      bankName: info.bank.name.trim(),
      accountNumber: info.bank.accountNumber.trim(),
      branch: info.bank.branch.trim(),
      ifsc: info.bank.ifsc.trim().toUpperCase(),

      standardNotes: info.notes.map((note: StandardNote) => note.text.trim()),

      invoiceSettings: {
        invoiceNumber: info.invoiceSettings.nextNumber,
        padding: info.invoiceSettings.padding,
        prefix: info.invoiceSettings.prefix.trim(),
        financialYear: info.invoiceSettings.financialYear.trim(),
      },
    };
  }

  transformResponse(response: any) {
    return {
      company: {
        name: response.name,
        description: response.businessDescription,
        address: response.address,
        gstin: response.gstin,
        pan: response.pan,
        state: response.stateCode,
        jurisdictionCity: response.city,
      },
      bank: {
        name: response.bankName,
        accountNumber: response.accountNumber,
        branch: response.branch,
        ifsc: response.ifsc,
      },
      invoiceSettings: {
        prefix: response.invoiceSettings.prefix,
        financialYear: response.invoiceSettings.financialYear,
        nextNumber: response.invoiceSettings.invoiceNumber,
        padding: response.invoiceSettings.padding,
      },
      notes: response.standardNotes.map((text: string, index: number) => ({
        id: index,
        text: text,
      })),
    };
  }
}
