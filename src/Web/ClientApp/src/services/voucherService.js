export async function validateVoucher(code) {
  const response = await fetch('/api/vouchers/validate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ code }),
  });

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
