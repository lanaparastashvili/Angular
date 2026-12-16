import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth';
import { CartService } from './cart';

describe('CartService', () => {
  beforeEach(() => {
    localStorage.removeItem('flower_shop_cart');
    localStorage.removeItem('flower_shop_users');
    localStorage.removeItem('flower_shop_session');
    TestBed.configureTestingModule({ providers: [CartService] });
  });

  it('clears cart items, totals, and persisted cart data', () => {
    TestBed.inject(AuthService).register('Flower Lover', 'user@example.com', 'secret1');
    const cart = TestBed.inject(CartService);
    expect(cart.openDrawer()).toBe(true);
    expect(cart.add({
      id: 1,
      name: 'Snowfall',
      price: 70,
      image: '/images/category-2.png',
      category: 'fresh',
    })).toBe(true);

    expect(cart.itemCount()).toBe(1);
    expect(cart.subtotal()).toBe(70);

    cart.clear();

    expect(cart.items()).toEqual([]);
    expect(cart.itemCount()).toBe(0);
    expect(cart.subtotal()).toBe(0);
    expect(cart.drawerOpen()).toBe(false);
    expect(localStorage.getItem('flower_shop_cart')).toBeNull();
  });

  it('persists quantity changes and keeps the quantity at a minimum of one', () => {
    TestBed.inject(AuthService).register('Flower Lover', 'user@example.com', 'secret1');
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

    expect(cart.items()[0].quantity).toBe(1);
    expect(cart.itemCount()).toBe(1);
    expect(cart.subtotal()).toBe(70);
    expect(JSON.parse(localStorage.getItem('flower_shop_cart')!)[0].quantity).toBe(1);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [CartService] });
    const reloadedCart = TestBed.inject(CartService);
    expect(reloadedCart.items()[0].quantity).toBe(1);

    reloadedCart.remove(product.id);
    expect(reloadedCart.items()).toEqual([]);
    expect(reloadedCart.subtotal()).toBe(0);
  });

  it('rejects non-integer quantities and malformed persisted data', () => {
    TestBed.inject(AuthService).register('Flower Lover', 'user@example.com', 'secret1');
    const cart = TestBed.inject(CartService);

    expect(() => cart.changeQuantity(1, 1.5)).toThrow(RangeError);

    localStorage.setItem('flower_shop_cart', '{invalid');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [CartService] });
    expect(() => TestBed.inject(CartService)).toThrow();
  });

  it('requires authentication for cart access and completes a pending add after login', () => {
    const auth = TestBed.inject(AuthService);
    const cart = TestBed.inject(CartService);
    const product = {
      id: 1,
      name: 'Snowfall',
      price: 70,
      image: '/images/category-2.png',
      category: 'fresh',
    };

    expect(cart.openDrawer()).toBe(false);
    expect(cart.add(product)).toBe(false);
    expect(cart.items()).toEqual([]);
    expect(cart.itemCount()).toBe(0);
    expect(localStorage.getItem('flower_shop_cart')).toBeNull();
    expect(cart.changeQuantity(product.id, 2)).toBe(false);
    expect(cart.remove(product.id)).toBe(false);

    auth.register('Flower Lover', 'user@example.com', 'secret1');
    expect(cart.completePendingAdd()).toBe(true);
    expect(cart.openDrawer()).toBe(true);
    expect(cart.items()).toEqual([{ product, quantity: 1 }]);
    expect(JSON.parse(localStorage.getItem('flower_shop_cart')!)[0].product.id).toBe(product.id);
  });

  it('cancels a pending add when the sign-in panel is closed', () => {
    const auth = TestBed.inject(AuthService);
    const cart = TestBed.inject(CartService);
    const product = {
      id: 1,
      name: 'Snowfall',
      price: 70,
      image: '/images/category-2.png',
      category: 'fresh',
    };

    expect(cart.add(product)).toBe(false);
    cart.cancelPendingAdd();
    auth.register('Flower Lover', 'user@example.com', 'secret1');

    expect(cart.completePendingAdd()).toBe(false);
    expect(cart.items()).toEqual([]);
    expect(localStorage.getItem('flower_shop_cart')).toBeNull();
  });
});
