import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class CheckoutComponent {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);

  readonly form = new FormBuilder().nonNullable.group({
    email: [this.auth.currentUser()?.email ?? '', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^[+0-9 ()-]{7,20}$/)]],
    recipientName: ['', [Validators.required, Validators.minLength(2)]],
    address: ['', [Validators.required, Validators.minLength(5)]],
    city: ['', [Validators.required]],
    postalCode: ['', [Validators.required]],
    cardName: ['', [Validators.required]],
    cardNumber: ['', [Validators.required, Validators.pattern(/^[0-9 ]{15,19}$/)]],
  });
  submitted = false;
  orderNumber = '';

  placeOrder(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.orderNumber = `KB-${Date.now().toString().slice(-8)}`;
    localStorage.setItem('flower_shop_last_order', JSON.stringify({
      orderNumber: this.orderNumber,
      customer: this.auth.currentUser()?.name,
      contact: this.form.getRawValue(),
      items: this.cart.items(),
      subtotal: this.cart.subtotal(),
      createdAt: new Date().toISOString(),
    }));
    this.submitted = true;
    this.cart.clear();
  }
}
