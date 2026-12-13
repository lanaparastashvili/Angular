import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

interface HomeTile {
  type: 'category' | 'image';
  label: string;
  category: string;
  image?: string;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class HomeComponent {
  readonly categoryColumns: HomeTile[][] = [
    [
      { type: 'category', label: 'Fresh Flowers', category: 'fresh' },
      { type: 'image', label: 'Flower arrangement', category: 'fresh', image: '/images/card-1.png' },
      { type: 'category', label: 'Live Plants', category: 'live' },
      { type: 'image', label: 'Plant arrangement', category: 'live', image: '/images/card-3.png' },
      { type: 'category', label: 'Fresheners', category: 'fresheners' },
    ],
    [
      { type: 'image', label: 'Bouquet arrangement', category: 'fresh', image: '/images/card-2.png' },
      { type: 'category', label: 'Dried Flowers', category: 'dried' },
      { type: 'image', label: 'Candle arrangement', category: 'candles', image: '/images/card-4.png' },
      { type: 'category', label: 'Aroma Candles', category: 'candles' },
      { type: 'image', label: 'Home fragrance', category: 'fresheners', image: '/images/card-5.png' },
    ],
  ];

  readonly callbackForm = new FormBuilder().nonNullable.group({
    phone: ['', [Validators.required, Validators.pattern(/^[+0-9 ()-]{7,20}$/)]],
  });
  callbackMessage = '';
  reviewIndex = 0;
  readonly reviews = [
    {
      quote: 'Ordered flowers online and they were the best bouquet! Impressed everyone around. Highly recommend this flower shop!',
      author: 'Ronald Richards',
    },
    {
      quote: 'The bouquet was beautiful and arrived on time. The flowers made the whole occasion feel special.',
      author: 'Courtney Henry',
    },
    {
      quote: 'Wonderful service and the freshest flowers. I will definitely order again.',
      author: 'Bessie Cooper',
    },
  ];

  sendCallbackRequest(): void {
    this.callbackMessage = '';
    this.callbackForm.markAllAsTouched();
    if (this.callbackForm.invalid) return;
    this.callbackMessage = 'Thank you. We will call you back.';
    this.callbackForm.reset();
  }

  moveReview(direction: number): void {
    this.reviewIndex = (this.reviewIndex + direction + this.reviews.length) % this.reviews.length;
  }
}
