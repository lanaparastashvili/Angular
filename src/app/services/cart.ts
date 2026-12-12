import { Injectable, signal, computed } from '@angular/core';
import { CartItem, Product } from '../models/product';

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly items = signal<CartItem[]>(this.readCart());
  readonly itemCount = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));
  readonly subtotal = computed(() =>
    this.items().reduce((sum, item) => sum + item.product.price * item.quantity, 0),
  );

  private readCart(): CartItem[] {
    const value = localStorage.getItem('flower_shop_cart');
    return value ? JSON.parse(value) : [];
  }

  private persist(): void {
    localStorage.setItem('flower_shop_cart', JSON.stringify(this.items()));
  }

  add(product: Product): void {
    const existing = this.items().find((item) => item.product.id === product.id);
    if (existing) {
      this.items.update((items) =>
        items.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        ),
      );
    } else {
      this.items.update((items) => [...items, { product, quantity: 1 }]);
    }
    this.persist();
  }

  changeQuantity(productId: number, quantity: number): void {
    if (quantity < 1) {
      this.items.update((items) => items.filter((item) => item.product.id !== productId));
    } else {
      this.items.update((items) =>
        items.map((item) => item.product.id === productId ? { ...item, quantity } : item),
      );
    }
    this.persist();
  }

  clear(): void {
    this.items.set([]);
    this.persist();
  }
}
