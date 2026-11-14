import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css'
})
export class CartComponent {
  // Injected Cart management service
  readonly cartService = inject(CartService);

  // Cart state and calculations from CartService
  readonly cart = this.cartService.cart;
  readonly subtotal = this.cartService.subtotal;
  readonly discountPercentage = this.cartService.discountPercentage;
  readonly discountAmount = this.cartService.discountAmount;
  readonly deliveryFee = this.cartService.deliveryFee;
  readonly total = this.cartService.total;

  // Quantity modification handlers
  incrementQuantity(itemId: number) {
    this.cartService.incrementQuantity(itemId);
  }

  decrementQuantity(itemId: number) {
    this.cartService.decrementQuantity(itemId);
  }

  // Remove product from cart handler
  removeFromCart(itemId: number) {
    this.cartService.removeFromCart(itemId);
  }

  // Checkout action
  checkout() {
    alert(`Order placed successfully!\nTotal: $${this.total()}`);
  }
}
