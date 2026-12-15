import { TestBed } from '@angular/core/testing';
import { CartService } from './cart';

describe('CartService', () => {
  beforeEach(() => {
    localStorage.removeItem('flower_shop_cart');
    TestBed.configureTestingModule({ providers: [CartService] });
  });

  it('clears cart items, totals, and persisted cart data', () => {
    const cart = TestBed.inject(CartService);
    cart.openDrawer();
    cart.add({
      id: 1,
      name: 'Snowfall',
      price: 70,
      image: '/images/category-2.png',
      category: 'fresh',
    });

    expect(cart.itemCount()).toBe(1);
    expect(cart.subtotal()).toBe(70);

    cart.clear();

    expect(cart.items()).toEqual([]);
    expect(cart.itemCount()).toBe(0);
    expect(cart.subtotal()).toBe(0);
    expect(cart.drawerOpen()).toBe(false);
    expect(localStorage.getItem('flower_shop_cart')).toBeNull();
  });

  it('persists quantity changes and removes an item when its quantity reaches zero', () => {
    const cart = TestBed.inject(CartService);
    const product = {
      id: 1,
      name: 'Snowfall',
      price: 70,
      image: '/images/category-2.png',
      category: 'fresh',
    };
    cart.add(product);
    cart.changeQuantity(product.id, 3);

    expect(cart.itemCount()).toBe(3);
    expect(cart.subtotal()).toBe(210);
    expect(JSON.parse(localStorage.getItem('flower_shop_cart')!)[0].quantity).toBe(3);

    cart.changeQuantity(product.id, 0);

    expect(cart.items()).toEqual([]);
    expect(cart.subtotal()).toBe(0);
  });

  it('rejects non-integer quantities and malformed persisted data', () => {
    const cart = TestBed.inject(CartService);

    expect(() => cart.changeQuantity(1, 1.5)).toThrow(RangeError);

    localStorage.setItem('flower_shop_cart', '{invalid');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [CartService] });
    expect(() => TestBed.inject(CartService)).toThrow();
  });
});
