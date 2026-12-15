import { Injectable, signal, computed } from '@angular/core';
import { CartItem, Product } from '../models/product';

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly items = signal<CartItem[]>(this.readCart());
  readonly drawerOpen = signal(false);
  readonly itemCount = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));
  readonly subtotal = computed(() =>
    this.items().reduce((sum, item) => sum + item.product.price * item.quantity, 0),
  );

  private readCart(): CartItem[] {
    const value = localStorage.getItem('flower_shop_cart');
    if (value === null) return [];
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed) || !parsed.every(isCartItem)) {
      throw new Error('Saved flower shop cart has an invalid format.');
    }
    return parsed;
  }

  private persist(): void {
    localStorage.setItem('flower_shop_cart', JSON.stringify(this.items()));
  }

  openDrawer(): void {
    this.drawerOpen.set(true);
  }

  closeDrawer(): void {
    this.drawerOpen.set(false);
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
    if (!Number.isInteger(quantity)) {
      throw new RangeError('Cart quantity must be a whole number.');
    }
    if (quantity < 1) {
      this.items.update((items) => items.filter((item) => item.product.id !== productId));
    } else {
      this.items.update((items) =>
        items.map((item) => item.product.id === productId ? { ...item, quantity } : item),
      );
    }
    this.persist();
  }

  remove(productId: number): void {
    this.items.update((items) => items.filter((item) => item.product.id !== productId));
    this.persist();
  }

  clear(): void {
    this.items.set([]);
    this.closeDrawer();
    localStorage.removeItem('flower_shop_cart');
  }
}

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== 'object' || value === null || !('product' in value) || !('quantity' in value)) {
    return false;
  }
  const product = value.product;
  return (
    typeof value.quantity === 'number' &&
    Number.isInteger(value.quantity) &&
    value.quantity > 0 &&
    typeof product === 'object' &&
    product !== null &&
    'id' in product && Number.isInteger(product.id) &&
    'name' in product && typeof product.name === 'string' &&
    'price' in product && typeof product.price === 'number' && Number.isFinite(product.price) && product.price >= 0 &&
    'image' in product && typeof product.image === 'string' &&
    'category' in product && typeof product.category === 'string'
  );
}
