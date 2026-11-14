import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartComponent } from './components/cart/cart.component';
import { ProductListComponent } from './components/product-list/product-list.component';
import { CartService } from './services/cart.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, CartComponent, ProductListComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly cartService = inject(CartService);

  // Navigation Links
  readonly navLinks = [
    { label: 'Shop', href: '#products' },
    { label: 'On Sale', href: '#products' },
    { label: 'New Arrivals', href: '#products' },
    { label: 'Brands', href: '#products' }
  ];

  // Cart total items count for header badge
  readonly totalCartItems = this.cartService.totalItemsCount;

  // Toast feedback message
  readonly toastMessage = this.cartService.toastMessage;
}
