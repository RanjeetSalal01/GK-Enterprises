import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NgxSonnerToaster } from 'ngx-sonner';
import { ConfirmDialog } from './shared/components/confirm-dialog/confirm-dialog';

@Component({
  imports: [RouterOutlet, NgxSonnerToaster, ConfirmDialog],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {}
