import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideArrowRight } from '@lucide/angular';

@Component({
  imports: [RouterLink, LucideArrowRight],
  selector: 'app-welcome',
  templateUrl: './welcome.html',
})
export class Welcome {
  protected readonly greeting = this.getGreeting();

  private getGreeting(): string {
    const hour = new Date().getHours();

    if (hour < 12) {
      return 'Good morning';
    }

    if (hour < 17) {
      return 'Good afternoon';
    }

    return 'Good evening';
  }
}
