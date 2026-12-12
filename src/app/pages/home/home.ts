import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart';
import { Product } from '../../models/product';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class HomeComponent {
  readonly cart = inject(CartService);
  readonly categories = [
    { name: 'Fresh Flowers', category: 'fresh', image: '/images/card-1.png' },
    { name: 'Dried Flowers', category: 'dried', image: '/images/card-2.png' },
    { name: 'Live Plants', category: 'live', image: '/images/card-3.png' },
    { name: 'Aroma Candles', category: 'candles', image: '/images/card-4.png' },
    { name: 'Fresheners', category: 'fresheners', image: '/images/card-5.png' },
  ];

  readonly featured: Product[] = [
    { id: 101, name: 'Snowfall', price: 70, image: '/images/category-2.png', category: 'fresh' },
    { id: 102, name: "Dawn's Delight", price: 70, image: '/images/category-3.png', category: 'fresh' },
    { id: 103, name: 'Pink Elegance', price: 70, image: '/images/category-4.png', category: 'fresh' },
  ];

  addToCart(product: Product): void {
    this.cart.add(product);
  }
}
