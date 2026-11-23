import { postWithToken } from "./client";

export function createOrder(token: string): Promise<void> {
  return postWithToken("/api/v1/order", token);
}
