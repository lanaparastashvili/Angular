import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product } from '../../models/product.model';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.css'
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;

  private readonly cartService = inject(CartService);

  onAddToCart(event?: MouseEvent) {
    if (event) {
      event.stopPropagation();
    }
    this.cartService.addToCart(this.product);
  }

  // Star Rating Calculation
  getFullStars(rating: number): number[] {
    return Array(Math.floor(rating)).fill(0);
  }

  hasHalfStar(rating: number): boolean {
    return rating % 1 !== 0;
  }

  getEmptyStars(rating: number): number[] {
    const emptyCount = 5 - Math.ceil(rating);
    return Array(Math.max(0, emptyCount)).fill(0);
  }
}
