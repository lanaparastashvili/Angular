import { Component, computed, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';

interface SavedShipping {
  country: string;
  city: string;
  deliveryDate: string;
  deliveryTime: string;
  address: string;
  apartment: string;
}

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class CheckoutComponent {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  private readonly fb = new FormBuilder().nonNullable;
  readonly currentStep = signal(1);
  readonly submitted = signal(false);
  readonly orderNumber = signal('');
  readonly promoMessage = signal('');
  readonly discount = signal(0);
  readonly total = computed(() => Math.max(0, this.cart.subtotal() - this.discount()));
  readonly minDeliveryDate = localDateString(new Date());
  private readonly savedShipping = this.readSavedShipping();

  readonly contactForm = this.fb.group({
    email: [this.auth.currentUser()?.email ?? '', [Validators.required, Validators.email]],
    recipientName: [this.auth.currentUser()?.name ?? '', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.pattern(/^[+0-9 ()-]{7,20}$/)]],
  });
  readonly shippingForm = this.fb.group({
    country: [this.savedShipping?.country ?? 'Ukraine', Validators.required],
    city: [this.savedShipping?.city ?? '', Validators.required],
    deliveryDate: [this.savedShipping?.deliveryDate ?? '', [Validators.required, notPastDate]],
    deliveryTime: [this.savedShipping?.deliveryTime ?? '', Validators.required],
    address: [this.savedShipping?.address ?? '', [Validators.required, Validators.minLength(5)]],
    apartment: [this.savedShipping?.apartment ?? ''],
    saveAddress: [this.savedShipping !== null],
  });
  readonly paymentForm = this.fb.group({
    cardNumber: ['', [Validators.required, validCardNumber]],
    expiry: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/), notExpired]],
    cvc: ['', [Validators.required, Validators.pattern(/^[0-9]{3,4}$/)]],
  });
  readonly promoForm = this.fb.group({ code: [''] });

  get subtotal(): number {
    return this.cart.subtotal();
  }

  private readSavedShipping(): SavedShipping | null {
    const value = localStorage.getItem('flower_shop_shipping');
    if (!value) return null;
    const parsed: unknown = JSON.parse(value);
    if (
      typeof parsed !== 'object' || parsed === null ||
      !('country' in parsed) || typeof parsed.country !== 'string' ||
      !('city' in parsed) || typeof parsed.city !== 'string' ||
      !('deliveryDate' in parsed) || typeof parsed.deliveryDate !== 'string' ||
      !('deliveryTime' in parsed) || typeof parsed.deliveryTime !== 'string' ||
      !('address' in parsed) || typeof parsed.address !== 'string' ||
      !('apartment' in parsed) || typeof parsed.apartment !== 'string'
    ) {
      throw new Error('Saved checkout address has an invalid format.');
    }
    return {
      country: parsed.country,
      city: parsed.city,
      deliveryDate: parsed.deliveryDate,
      deliveryTime: parsed.deliveryTime,
      address: parsed.address,
      apartment: parsed.apartment,
    };
  }

  continueFromContact(): void {
    this.contactForm.markAllAsTouched();
    if (this.contactForm.invalid || this.cart.items().length === 0) return;
    this.currentStep.set(2);
  }

  continueFromShipping(): void {
    this.shippingForm.markAllAsTouched();
    if (this.shippingForm.invalid) return;
    this.currentStep.set(3);
  }

  back(): void {
    this.currentStep.update((step) => Math.max(1, step - 1));
  }

  applyPromo(): void {
    const code = this.promoForm.controls.code.value.trim().toUpperCase();
    if (!code) {
      this.discount.set(0);
      this.promoMessage.set('Enter a gift card code.');
      return;
    }
    if (code !== 'FLOWERS10') {
      this.discount.set(0);
      this.promoMessage.set('This gift card code is not valid.');
      return;
    }
    this.discount.set(Math.round(this.subtotal * 0.1 * 100) / 100);
    this.promoMessage.set('Gift card applied.');
  }

  placeOrder(): void {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      this.currentStep.set(1);
      return;
    }
    if (this.shippingForm.invalid) {
      this.shippingForm.markAllAsTouched();
      this.currentStep.set(2);
      return;
    }
    this.paymentForm.markAllAsTouched();
    if (this.paymentForm.invalid || this.cart.items().length === 0) return;
    const orderNumber = `KB-${Date.now().toString().slice(-8)}`;
    const shipping = this.shippingForm.getRawValue();
    if (shipping.saveAddress) {
      const { country, city, deliveryDate, deliveryTime, address, apartment } = shipping;
      localStorage.setItem('flower_shop_shipping', JSON.stringify({
        country, city, deliveryDate, deliveryTime, address, apartment,
      }));
    } else {
      localStorage.removeItem('flower_shop_shipping');
    }
    localStorage.setItem('flower_shop_last_order', JSON.stringify({
      orderNumber,
      customer: this.auth.currentUser()?.name,
      contact: this.contactForm.getRawValue(),
      shipping,
      items: this.cart.items(),
      subtotal: this.subtotal,
      discount: this.discount(),
      total: this.total(),
      createdAt: new Date().toISOString(),
    }));
    this.orderNumber.set(orderNumber);
    this.submitted.set(true);
    this.cart.clear();
  }
}

function localDateString(date: Date): string {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}

function notPastDate(control: AbstractControl<string>): ValidationErrors | null {
  return control.value && control.value < localDateString(new Date()) ? { pastDate: true } : null;
}

function notExpired(control: AbstractControl<string>): ValidationErrors | null {
  if (!control.value || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(control.value)) return null;
  const [month, shortYear] = control.value.split('/').map(Number);
  const enteredYear = 2000 + shortYear;
  const now = new Date();
  return enteredYear < now.getFullYear() ||
    (enteredYear === now.getFullYear() && month < now.getMonth() + 1)
    ? { expired: true }
    : null;
}

function validCardNumber(control: AbstractControl<string>): ValidationErrors | null {
  const digits = control.value.replace(/\s/g, '');
  if (!/^\d{15,19}$/.test(digits)) return { cardNumber: true };
  let sum = 0;
  let doubleDigit = false;
  for (let index = digits.length - 1; index >= 0; index--) {
    let digit = Number(digits[index]);
    if (doubleDigit) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    doubleDigit = !doubleDigit;
  }
  return sum % 10 === 0 ? null : { cardNumber: true };
}
