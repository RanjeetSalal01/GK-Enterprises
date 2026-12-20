import { Component, effect, ElementRef, inject, viewChild } from '@angular/core';
import { Confirm } from '../../../core/services/confirm';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.html',
})
export class ConfirmDialog {
  confirm = inject(Confirm);
  dialog = viewChild<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    // open or close the native dialog whenever a request starts or ends
    effect(() => {
      const element = this.dialog()?.nativeElement;
      if (!element) return;

      if (this.confirm.request()) {
        if (!element.open) element.showModal();
      } else if (element.open) {
        element.close();
      }
    });
  }

  // a click on the dark area around the box (the dialog element itself)
  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.confirm.answer(false);
  }
}