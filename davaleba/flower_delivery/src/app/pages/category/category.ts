import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { CartService } from '../../services/cart';
import { Product } from '../../models/product';
import { ProductCardComponent } from '../../components/product-card/product-card';

@Component({
  selector: 'app-category',
  imports: [ProductCardComponent],
  templateUrl: './category.html',
  styleUrl: './category.css',
})
export class CategoryComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly cart = inject(CartService);
  readonly category = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('category') ?? 'fresh')),
    { initialValue: 'fresh' },
  );
  addedProduct = '';

  readonly productColumns: Product[][] = [
    [
      { id: 1, name: 'Snowfall', price: 70, image: '/images/category-2.png', category: 'fresh' },
      { id: 2, name: 'Pink Elegance', price: 70, image: '/images/category-3.png', category: 'fresh' },
      { id: 3, name: 'Autumn Symphony', price: 70, image: '/images/category-4.png', category: 'fresh' },
      { id: 4, name: 'Serenity', price: 89, image: '/images/category-5.png', category: 'fresh' },
      { id: 5, name: 'Mystical Majesty', price: 80, image: '/images/category-6.png', category: 'fresh' },
    ],
    [
      { id: 6, name: "Dawn's Delight", price: 70, image: '/images/category-7.png', category: 'fresh' },
      { id: 7, name: 'Rustic Charm', price: 70, image: '/images/category-8.png', category: 'fresh' },
      { id: 8, name: 'Rosy Delight', price: 70, image: '/images/category-9.png', category: 'fresh' },
      { id: 9, name: 'Blue Harmony', price: 55, image: '/images/category-10.png', category: 'fresh' },
      { id: 10, name: 'Blazing Blossoms', price: 70, image: '/images/category-11.png', category: 'fresh' },
    ],
  ];

  get categoryTitle(): string {
    const category = this.category().toLowerCase();
    if (category === 'all' || category === 'fresh') return 'Fresh Flowers';
    const titles: Record<string, string> = {
      dried: 'Dried Flowers',
      live: 'Live Plants',
      candles: 'Aroma Candles',
      fresheners: 'Fresheners',
      vases: 'Designer Vases',
    };
    return titles[category] ?? titleCaseFallback(this.category());
  }

  add(product: Product): void {
    if (!this.cart.add(product)) {
      void this.router.navigate(['/sign-in'], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    this.addedProduct = `${product.name} added to cart`;
  }
}

function titleCaseFallback(value: string): string {
  return value.replace(/[-_]/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}
