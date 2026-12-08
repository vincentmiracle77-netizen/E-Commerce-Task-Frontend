import { postWithToken } from "./client";

export type OrderPaymentMethod =
  | "CARD"
  | "BANK_TRANSFER"
  | "CASH_ON_DELIVERY";

export interface CreateOrderRequest {
  fullName: string;
  phone: string;
  address: string;
  state: string;
  lga: string;
  paymentMethod: OrderPaymentMethod;
}

export function createOrder(
  token: string,
  payload: CreateOrderRequest,
): Promise<void> {
  return postWithToken("/api/v1/order", token, payload);
}
