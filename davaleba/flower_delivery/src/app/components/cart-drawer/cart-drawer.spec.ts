import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CartDrawerComponent } from './cart-drawer';
import { CartService } from '../../services/cart';

describe('CartDrawerComponent', () => {
  beforeEach(() => {
    localStorage.removeItem('flower_shop_cart');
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
});
