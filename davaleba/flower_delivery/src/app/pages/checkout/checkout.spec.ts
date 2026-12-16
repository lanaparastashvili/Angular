import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CheckoutComponent } from './checkout';
import { CartService } from '../../services/cart';
import { AuthService } from '../../services/auth';

describe('CheckoutComponent', () => {
  beforeEach(() => {
    localStorage.removeItem('flower_shop_cart');
    localStorage.removeItem('flower_shop_users');
    localStorage.removeItem('flower_shop_session');
    localStorage.removeItem('flower_shop_shipping');
    localStorage.removeItem('flower_shop_last_order');
    TestBed.configureTestingModule({
      imports: [CheckoutComponent],
      providers: [provideRouter([]), AuthService, CartService],
    });
    TestBed.inject(AuthService).register('Flower Lover', 'flower@example.com', 'secret1');
  });

  it('keeps entered details across steps and applies the demo promo code', () => {
    const fixture = TestBed.createComponent(CheckoutComponent);
    const checkout = fixture.componentInstance;
    const cart = TestBed.inject(CartService);
    cart.add({
      id: 1,
      name: 'Snowfall',
      price: 70,
      image: '/images/category-2.png',
      category: 'fresh',
    });
    checkout.contactForm.setValue({
      email: 'flower@example.com',
      recipientName: 'Flower Lover',
      phone: '+380 123 456 789',
    });

    checkout.continueFromContact();

    expect(checkout.currentStep()).toBe(2);
    checkout.shippingForm.patchValue({
      city: 'Kyiv',
      deliveryDate: checkout.minDeliveryDate,
      deliveryTime: 'morning',
      address: 'Flower Street 1',
    });
    checkout.continueFromShipping();

    expect(checkout.currentStep()).toBe(3);
    checkout.back();
    expect(checkout.contactForm.controls.email.value).toBe('flower@example.com');
    expect(checkout.shippingForm.controls.city.value).toBe('Kyiv');

    checkout.promoForm.controls.code.setValue(' flowers10 ');
    checkout.applyPromo();
    expect(checkout.discount()).toBe(7);
    expect(checkout.total()).toBe(63);
  });

  it('requires valid checkout steps and confirms orders without storing card details', () => {
    const fixture = TestBed.createComponent(CheckoutComponent);
    const checkout = fixture.componentInstance;
    const cart = TestBed.inject(CartService);
    cart.add({
      id: 1,
      name: 'Snowfall',
      price: 70,
      image: '/images/category-2.png',
      category: 'fresh',
    });
    checkout.paymentForm.setValue({
      cardNumber: '4242 4242 4242 4242',
      expiry: futureExpiry(),
      cvc: '123',
    });
    checkout.placeOrder();
    expect(checkout.currentStep()).toBe(1);
    expect(checkout.submitted()).toBe(false);

    checkout.contactForm.setValue({
      email: 'flower@example.com',
      recipientName: 'Flower Lover',
      phone: '+380 123 456 789',
    });
    checkout.shippingForm.patchValue({
      city: 'Kyiv',
      deliveryDate: checkout.minDeliveryDate,
      deliveryTime: 'morning',
      address: 'Flower Street 1',
    });
    checkout.paymentForm.setValue({
      cardNumber: '4242 4242 4242 4242',
      expiry: futureExpiry(),
      cvc: '123',
    });
    checkout.placeOrder();

    expect(checkout.submitted()).toBe(true);
    expect(checkout.orderNumber()).toMatch(/^KB-\d{8}$/);
    expect(cart.items()).toEqual([]);
    const order = JSON.parse(localStorage.getItem('flower_shop_last_order')!);
    expect(order.total).toBe(70);
    expect(order.payment).toBeUndefined();
    expect(JSON.stringify(order)).not.toContain('4242');
  });

  it('rejects expired cards, invalid card numbers, and past delivery dates', () => {
    const checkout = TestBed.createComponent(CheckoutComponent).componentInstance;
    checkout.paymentForm.controls.cardNumber.setValue('1234 5678 9012 3456');
    checkout.paymentForm.controls.expiry.setValue('01/20');
    checkout.shippingForm.controls.deliveryDate.setValue(previousDate(checkout.minDeliveryDate));

    expect(checkout.paymentForm.controls.cardNumber.hasError('cardNumber')).toBe(true);
    expect(checkout.paymentForm.controls.expiry.hasError('expired')).toBe(true);
    expect(checkout.shippingForm.controls.deliveryDate.hasError('pastDate')).toBe(true);
  });
});

function futureExpiry(): string {
  const date = new Date();
  date.setMonth(date.getMonth() + 1);
  return `${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getFullYear()).slice(-2)}`;
}

function previousDate(date: string): string {
  const previous = new Date(`${date}T12:00:00`);
  previous.setDate(previous.getDate() - 1);
  const localDate = new Date(previous.getTime() - previous.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}
