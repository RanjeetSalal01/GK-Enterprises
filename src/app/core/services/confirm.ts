import { Injectable, Service, signal } from '@angular/core';

export interface ConfirmData {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean; // red confirm button, for deletes
}

interface ConfirmRequest extends ConfirmData {
  resolve: (ok: boolean) => void;
}

@Service()
export class Confirm {
  request = signal<ConfirmRequest | null>(null);

  // resolves true if the user confirms, false for cancel, Esc or a click outside
  ask(data: ConfirmData): Promise<boolean> {
    this.answer(false); // closes a dialog that is already open
    return new Promise((resolve) => this.request.set({ ...data, resolve }));
  }

  answer(ok: boolean): void {
    const current = this.request();
    if (!current) return;
    this.request.set(null);
    current.resolve(ok);
  }
}