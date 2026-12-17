import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  LucideDynamicIcon,
  LucideFilePlus,
  LucideHistory,
  LucideHouse,
  LucidePackage,
  LucideSettings,
  LucideUser,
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
      label: 'Billing',
      route: '/create-bill',
      icon: LucideFilePlus,
    },
    {
      label: 'Product',
      route: '/product',
      icon: LucidePackage,
    },
    {
      label: 'Customer',
      route: '/customer',
      icon: LucideUser,
    },
    {
      label: 'Settings',
      route: '/settings',
      icon: LucideSettings,
    },
  ];
}
