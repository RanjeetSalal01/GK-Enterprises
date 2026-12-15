import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  LucideDynamicIcon,
  LucideFilePlus,
  LucideHistory,
  LucideHouse,
  LucideSettings,
  type LucideIcon,
} from '@lucide/angular';

type NavigationItem = {
  label: string;
  route: string;
  icon: LucideIcon;
};

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet, LucideDynamicIcon],
  selector: 'app-home-layout',
  templateUrl: './home-layout.html',
})
export class HomeLayout {
  protected readonly navigationItems: NavigationItem[] = [
    {
      label: 'Home',
      route: '/home',
      icon: LucideHouse,
    },
    {
      label: 'Create Bill',
      route: '/create-bill',
      icon: LucideFilePlus,
    },
    {
      label: 'History',
      route: '/history',
      icon: LucideHistory,
    },
    {
      label: 'Settings',
      route: '/settings',
      icon: LucideSettings,
    },
  ];
}
