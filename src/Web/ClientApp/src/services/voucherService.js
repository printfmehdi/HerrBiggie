import { OrdersClient } from "../web-api-client.ts";

export async function validateVoucher(code) {

   const client = new OrdersClient();

   const response = await client.validateVoucher(code);

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Voucher is invalid or expired');
  }

  try {
    return await response.json();
  } catch {
    return {};
  }
}
