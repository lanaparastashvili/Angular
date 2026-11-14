import { Product, CartItem } from '../models/product.model';

export const PRODUCTS_DATA: Product[] = [
  {
    id: 1,
    image: '/images/image1.png',
    name: 'Gradient Graphic T-shirt',
    price: 145,
    is_new: true,
    is_discounted: false,
    discount_percentage: null,
    rating: 3.5,
    defaultSize: 'Large',
    defaultColor: 'White'
  },
  {
    id: 2,
    image: '/images/image2.png',
    name: 'Polo with Tipping Details',
    price: 180,
    is_new: true,
    is_discounted: false,
    discount_percentage: null,
    rating: 4.5,
    defaultSize: 'Medium',
    defaultColor: 'Pink'
  },
  {
    id: 3,
    image: '/images/image3.png',
    name: 'Black Striped T-shirt',
    price: 120,
    original_price: 160,
    is_new: false,
    is_discounted: true,
    discount_percentage: '-30%',
    rating: 5.0,
    defaultSize: 'Large',
    defaultColor: 'White/Black'
  },
  {
    id: 4,
    image: '/images/image4.png',
    name: 'Skinny Fit Jeans',
    price: 240,
    original_price: 260,
    is_new: false,
    is_discounted: true,
    discount_percentage: '-20%',
    rating: 3.5,
    defaultSize: 'Large',
    defaultColor: 'Blue'
  },
  {
    id: 5,
    image: '/images/image5.png',
    name: 'Checkered Shirt',
    price: 180,
    is_new: true,
    is_discounted: false,
    discount_percentage: null,
    rating: 4.5,
    defaultSize: 'Medium',
    defaultColor: 'Red'
  },
  {
    id: 6,
    image: '/images/image6.png',
    name: 'Sleeve Striped T-shirt',
    price: 130,
    original_price: 160,
    is_new: false,
    is_discounted: true,
    discount_percentage: '-30%',
    rating: 4.5,
    defaultSize: 'Medium',
    defaultColor: 'Orange'
  },
  {
    id: 7,
    image: '/images/image7.png',
    name: 'Vertical Striped Shirt',
    price: 212,
    original_price: 232,
    is_new: false,
    is_discounted: true,
    discount_percentage: '-20%',
    rating: 5.0,
    defaultSize: 'Large',
    defaultColor: 'Green'
  },
  {
    id: 8,
    image: '/images/image8.png',
    name: 'Courage Graphic T-shirt',
    price: 145,
    is_new: true,
    is_discounted: false,
    discount_percentage: null,
    rating: 4.0,
    defaultSize: 'Medium',
    defaultColor: 'Orange'
  },
  {
    id: 9,
    image: '/images/image9.png',
    name: 'Loose Fit Bermuda Shorts',
    price: 80,
    is_new: false,
    is_discounted: false,
    discount_percentage: null,
    rating: 3.0,
    defaultSize: 'Medium',
    defaultColor: 'Blue'
  }
];

export const INITIAL_CART_DATA: CartItem[] = [
  {
    id: 1,
    productId: 1,
    name: 'Gradient Graphic T-shirt',
    image: '/images/image1.png',
    size: 'Large',
    color: 'White',
    price: 145,
    quantity: 1
  },
  {
    id: 2,
    productId: 5,
    name: 'Checkered Shirt',
    image: '/images/image5.png',
    size: 'Medium',
    color: 'Red',
    price: 180,
    quantity: 1
  },
  {
    id: 3,
    productId: 4,
    name: 'Skinny Fit Jeans',
    image: '/images/image4.png',
    size: 'Large',
    color: 'Blue',
    price: 240,
    quantity: 1
  }
];
