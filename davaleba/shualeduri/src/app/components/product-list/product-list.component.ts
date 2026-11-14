import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../services/product.service';
import { ProductCardComponent } from '../product-card/product-card.component';
import { Product } from '../../models/product.model';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, ProductCardComponent],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.css'
})
export class ProductListComponent {
  // Injected Product management service
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);

  // Products signal from service
  readonly products = this.productService.products;

  // Add to cart action
  onAddToCart(product: Product) {
    this.cartService.addToCart(product);
  }
}
