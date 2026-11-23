export interface CartLine {
  productId: string;
  quantity: number;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  total: number;
}
