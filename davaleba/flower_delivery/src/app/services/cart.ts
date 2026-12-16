import { Injectable, signal, computed, inject } from '@angular/core';
import { CartItem, Product } from '../models/product';
import { AuthService } from './auth';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly auth = inject(AuthService);
  private pendingAdd: Product | null = null;
  readonly items = signal<CartItem[]>(this.auth.isAuthenticated() ? this.readCart() : []);
  readonly drawerOpen = signal(false);
  readonly itemCount = computed(() => this.auth.isAuthenticated()
    ? this.items().reduce((sum, item) => sum + item.quantity, 0)
    : 0);
  readonly subtotal = computed(() =>
    this.auth.isAuthenticated()
      ? this.items().reduce((sum, item) => sum + item.product.price * item.quantity, 0)
      : 0,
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

  openDrawer(): boolean {
    if (!this.auth.isAuthenticated()) return false;
    this.drawerOpen.set(true);
    return true;
  }

  closeDrawer(): void {
    this.drawerOpen.set(false);
  }

  add(product: Product): boolean {
    if (!this.auth.isAuthenticated()) {
      this.pendingAdd = product;
      return false;
    }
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
    return true;
  }

  completePendingAdd(): boolean {
    if (!this.auth.isAuthenticated() || !this.pendingAdd) return false;
    const product = this.pendingAdd;
    this.pendingAdd = null;
    return this.add(product);
  }

  cancelPendingAdd(): void {
    this.pendingAdd = null;
  }

  changeQuantity(productId: number, quantity: number): boolean {
    if (!Number.isInteger(quantity)) {
      throw new RangeError('Cart quantity must be a whole number.');
    }
    if (!this.auth.isAuthenticated()) return false;
    const minimumQuantity = Math.max(1, quantity);
    this.items.update((items) =>
      items.map((item) => item.product.id === productId
        ? { ...item, quantity: minimumQuantity }
        : item),
    );
    this.persist();
    return true;
  }

  remove(productId: number): boolean {
    if (!this.auth.isAuthenticated()) return false;
    this.items.update((items) => items.filter((item) => item.product.id !== productId));
    this.persist();
    return true;
  }

  clear(): void {
    this.cancelPendingAdd();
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
