import { Component, inject } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { CartService } from '../../services/cart';
import { Product } from '../../models/product';

@Component({
  selector: 'app-category',
  imports: [TitleCasePipe],
  templateUrl: './category.html',
  styleUrl: './category.css',
})
export class CategoryComponent {
  private readonly route = inject(ActivatedRoute);
  readonly cart = inject(CartService);
  readonly category = toSignal(this.route.paramMap.pipe(map((params) => params.get('category') ?? 'all')), { initialValue: 'all' });

  readonly products: Product[] = [
    { id: 1, name: 'Snowfall', price: 70, image: '/images/category-2.png', category: 'fresh' },
    { id: 2, name: "Dawn's Delight", price: 70, image: '/images/category-3.png', category: 'fresh' },
    { id: 3, name: 'Pink Elegance', price: 70, image: '/images/category-4.png', category: 'fresh' },
    { id: 4, name: 'Rustic Charm', price: 70, image: '/images/category-5.png', category: 'fresh' },
    { id: 5, name: 'Autumn Symphony', price: 70, image: '/images/category-6.png', category: 'dried' },
    { id: 6, name: 'Rosy Delight', price: 55, image: '/images/category-7.png', category: 'dried' },
    { id: 7, name: 'Serenity', price: 85, image: '/images/category-8.png', category: 'fresh' },
    { id: 8, name: 'Blue Harmony', price: 55, image: '/images/category-9.png', category: 'live' },
    { id: 9, name: 'Mystical Majesty', price: 45, image: '/images/category-10.png', category: 'candles' },
    { id: 10, name: 'Blazing Blossoms', price: 65, image: '/images/category-11.png', category: 'fresheners' },
  ];

  filteredProducts(): Product[] {
    return this.category() === 'all'
      ? this.products
      : this.products.filter((product) => product.category === this.category());
  }

  add(product: Product): void {
    this.cart.add(product);
  }
}
