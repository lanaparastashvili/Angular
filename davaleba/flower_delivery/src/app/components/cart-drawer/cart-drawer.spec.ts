import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CartDrawerComponent } from './cart-drawer';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';

describe('CartDrawerComponent', () => {
  beforeEach(() => {
    localStorage.removeItem('flower_shop_cart');
    localStorage.removeItem('flower_shop_users');
    localStorage.removeItem('flower_shop_session');
    TestBed.configureTestingModule({
      imports: [CartDrawerComponent],
      providers: [provideRouter([]), CartService],
    });
  });

  it('locks background scrolling while open and restores it on close', () => {
    document.body.style.overflow = 'auto';
    const fixture = TestBed.createComponent(CartDrawerComponent);
    fixture.detectChanges();

    expect(document.body.style.overflow).toBe('auto');
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    expect(document.body.style.overflow).toBe('hidden');
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeTruthy();

    fixture.componentRef.setInput('open', false);
    fixture.detectChanges();
    expect(document.body.style.overflow).toBe('auto');
    fixture.destroy();
    document.body.style.overflow = '';
  });

  it('emits close on Escape', () => {
    const fixture = TestBed.createComponent(CartDrawerComponent);
    const close = vi.fn();
    fixture.componentInstance.close.subscribe(close);
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(close).toHaveBeenCalledOnce();
    fixture.destroy();
    document.body.style.overflow = '';
  });

  it('updates line totals and removes items explicitly from the drawer', () => {
    TestBed.inject(AuthService).register('Flower Lover', 'user@example.com', 'secret1');
    const cart = TestBed.inject(CartService);
    cart.add({
      id: 1,
      name: 'Snowfall',
      price: 70,
      image: '/images/category-2.png',
      category: 'fresh',
    });

    const fixture = TestBed.createComponent(CartDrawerComponent);
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();

    const increment = fixture.nativeElement.querySelector(
      '[aria-label="Increase Snowfall quantity"]',
    ) as HTMLButtonElement;
    increment.click();
    fixture.detectChanges();

    expect(cart.itemCount()).toBe(2);
    expect(cart.subtotal()).toBe(140);
    expect(fixture.nativeElement.querySelector('.cart-item-price strong').textContent.trim()).toBe('$140.00');
    expect(JSON.parse(localStorage.getItem('flower_shop_cart')!)[0].quantity).toBe(2);

    const decrement = fixture.nativeElement.querySelector(
      '[aria-label="Decrease Snowfall quantity"]',
    ) as HTMLButtonElement;
    decrement.click();
    fixture.detectChanges();
    expect(cart.items()[0].quantity).toBe(1);
    expect(decrement.disabled).toBe(true);

    const remove = fixture.nativeElement.querySelector(
      '[aria-label="Remove Snowfall from cart"]',
    ) as HTMLButtonElement;
    remove.click();
    fixture.detectChanges();

    expect(cart.items()).toEqual([]);
    expect(cart.itemCount()).toBe(0);
    expect(cart.subtotal()).toBe(0);
    expect(fixture.nativeElement.querySelector('.cart-empty p').textContent.trim()).toBe('Your cart is empty.');
    expect(fixture.nativeElement.querySelector('.cart-empty a').getAttribute('href')).toBe('/shop/category/all');
    expect(JSON.parse(localStorage.getItem('flower_shop_cart')!)).toEqual([]);
    fixture.destroy();
    document.body.style.overflow = '';
  });
});
