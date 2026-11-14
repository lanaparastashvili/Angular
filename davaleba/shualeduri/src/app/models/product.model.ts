export interface Product {
  id: number;
  image: string;
  name: string;
  price: number;
  original_price?: number;
  is_new: boolean;
  is_discounted: boolean;
  discount_percentage?: string | null;
  rating: number;
  defaultSize: string;
  defaultColor: string;
}

export interface CartItem {
  id: number;
  productId: number;
  name: string;
  image: string;
  size: string;
  color: string;
  price: number;
  quantity: number;
}
