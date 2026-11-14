import { Injectable, computed, signal } from '@angular/core';
import { CartItem, Product } from '../models/product.model';
import { INITIAL_CART_DATA } from '../data/data';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  // Cart items state initialized with items from data.ts
  private readonly cartSignal = signal<CartItem[]>(INITIAL_CART_DATA);

  // Readonly accessor for cart items
  readonly cart = this.cartSignal.asReadonly();

  // Toast feedback message
  readonly toastMessage = signal<string | null>(null);

  // Discount percentage (20%)
  readonly discountPercentage = 20;

  // Total quantity of items in the cart
  readonly totalItemsCount = computed(() => {
    return this.cartSignal().reduce((sum, item) => sum + item.quantity, 0);
  });

  // Subtotal calculation: sum of (price * quantity) for all items
  readonly subtotal = computed(() => {
    return this.cartSignal().reduce((sum, item) => sum + item.price * item.quantity, 0);
  });

  // Discount amount calculation
  readonly discountAmount = computed(() => {
    if (this.cartSignal().length === 0) return 0;
    return Math.round(this.subtotal() * (this.discountPercentage / 100));
  });

  // Delivery fee calculation
  readonly deliveryFee = computed(() => {
    return this.cartSignal().length > 0 ? 15 : 0;
  });

  // Total calculation: subtotal - discount + delivery fee
  readonly total = computed(() => {
    if (this.cartSignal().length === 0) return 0;
    return this.subtotal() - this.discountAmount() + this.deliveryFee();
  });

  // Add product to cart
  addToCart(product: Product) {
    const existing = this.cartSignal().find(item => item.productId === product.id);
    if (existing) {
      this.incrementQuantity(existing.id);
      this.showToast(`Updated quantity for "${product.name}"`);
    } else {
      const newItem: CartItem = {
        id: Date.now(),
        productId: product.id,
        name: product.name,
        image: product.image,
        size: product.defaultSize,
        color: product.defaultColor,
        price: product.price,
        quantity: 1
      };
      this.cartSignal.update(items => [...items, newItem]);
      this.showToast(`Added "${product.name}" to cart`);
    }
  }

  // Increment product quantity
  incrementQuantity(itemId: number) {
    this.cartSignal.update(items =>
      items.map(item =>
        item.id === itemId ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  }

  // Decrement product quantity (min 1)
  decrementQuantity(itemId: number) {
    this.cartSignal.update(items =>
      items.map(item => {
        if (item.id === itemId) {
          const newQty = item.quantity - 1;
          return newQty > 0 ? { ...item, quantity: newQty } : item;
        }
        return item;
      })
    );
  }

  // Remove item from cart
  removeFromCart(itemId: number) {
    this.cartSignal.update(items => items.filter(item => item.id !== itemId));
    this.showToast('Item removed from cart');
  }

  // Clear entire cart
  clearCart() {
    this.cartSignal.set([]);
  }

  // Show temporary toast message
  showToast(message: string) {
    this.toastMessage.set(message);
    setTimeout(() => {
      this.toastMessage.set(null);
    }, 2500);
  }
}
