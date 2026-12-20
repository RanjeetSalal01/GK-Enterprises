import { Component, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-skeleton-form',
  templateUrl: './skeleton-form.html',
})
export class SkeletonForm {
  title = input.required<string>();

  // fixed layout: 3 cards with 4 fields each
  cards = [1, 2, 3];
  fields = [1, 2, 3, 4];
}
