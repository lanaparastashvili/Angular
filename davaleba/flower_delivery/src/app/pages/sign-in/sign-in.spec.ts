import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { SignInComponent } from './sign-in';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';

describe('SignInComponent cart access', () => {
  beforeEach(() => {
    localStorage.removeItem('flower_shop_cart');
    localStorage.removeItem('flower_shop_users');
    localStorage.removeItem('flower_shop_session');
    TestBed.configureTestingModule({
      imports: [SignInComponent],
      providers: [provideRouter([]), AuthService, CartService],
    });
  });

  it('adds the requested product after successful login', () => {
    const auth = TestBed.inject(AuthService);
    auth.register('Flower Lover', 'user@example.com', 'secret1');
    auth.logout();

    const cart = TestBed.inject(CartService);
    const product = {
      id: 1,
      name: 'Snowfall',
      price: 70,
      image: '/images/category-2.png',
      category: 'fresh',
    };
    expect(cart.add(product)).toBe(false);

    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(SignInComponent);
    fixture.componentInstance.form.setValue({ email: 'user@example.com', password: 'secret1' });
    fixture.componentInstance.submit();

    expect(auth.isAuthenticated()).toBe(true);
    expect(cart.items()).toEqual([{ product, quantity: 1 }]);
    expect(JSON.parse(localStorage.getItem('flower_shop_cart')!)[0].product.id).toBe(product.id);
    fixture.destroy();
  });

  it('cancels the requested product when sign-in is closed', () => {
    const cart = TestBed.inject(CartService);
    const product = {
      id: 1,
      name: 'Snowfall',
      price: 70,
      image: '/images/category-2.png',
      category: 'fresh',
    };
    expect(cart.add(product)).toBe(false);

    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(SignInComponent);
    fixture.componentInstance.close();
    TestBed.inject(AuthService).register('Flower Lover', 'user@example.com', 'secret1');

    expect(cart.completePendingAdd()).toBe(false);
    expect(cart.items()).toEqual([]);
    fixture.destroy();
  });
});
