import { Component, computed, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-skeleton-list',
  templateUrl: './skeleton-list.html',
})
export class SkeletonList {
  title = input.required<string>();
  subtitle = input('');

  rows = [1, 2, 3, 4, 5, 6, 7, 8];
}
