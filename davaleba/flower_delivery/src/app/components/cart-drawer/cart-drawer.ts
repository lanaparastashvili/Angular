import { DOCUMENT } from '@angular/common';
import { Component, HostListener, inject, input, OnDestroy, OnChanges, output, SimpleChanges } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart';

@Component({
  selector: 'app-cart-drawer',
  imports: [RouterLink],
  templateUrl: './cart-drawer.html',
  styleUrl: './cart-drawer.css',
})
export class CartDrawerComponent implements OnChanges, OnDestroy {
  readonly open = input(false);
  readonly close = output<void>();
  readonly cart = inject(CartService);
  private readonly document = inject(DOCUMENT);
  private originalBodyOverflow = '';
  private scrollLocked = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['open']) return;
    if (this.open()) {
      this.originalBodyOverflow = this.document.body.style.overflow;
      this.document.body.style.overflow = 'hidden';
      this.scrollLocked = true;
    } else if (!changes['open'].firstChange) {
      this.restoreBodyScroll();
    }
  }

  ngOnDestroy(): void {
    this.restoreBodyScroll();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open()) this.close.emit();
  }

  private restoreBodyScroll(): void {
    if (!this.scrollLocked) return;
    this.document.body.style.overflow = this.originalBodyOverflow;
    this.scrollLocked = false;
  }
}
