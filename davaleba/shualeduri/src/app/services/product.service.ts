import { Injectable, signal } from '@angular/core';
import { Product } from '../models/product.model';
import { PRODUCTS_DATA } from '../data/data';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  // Products signal initialized from data.ts
  private readonly productsSignal = signal<Product[]>(PRODUCTS_DATA);

  // Readonly signal accessor for components
  readonly products = this.productsSignal.asReadonly();

  // Helper method to retrieve all products
  getProducts(): Product[] {
    return this.productsSignal();
  }

  // Helper method to retrieve product by id
  getProductById(id: number): Product | undefined {
    return this.productsSignal().find(product => product.id === id);
  }
}
