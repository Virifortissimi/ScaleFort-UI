/**
 * VAT shown on the website. Prices are quoted before VAT; the API adds VAT when it sets up the
 * Paystack payment (ScalefortAPI Services/Payments/Vat.cs), so keep this rate in step with the
 * API's Tax:VatRate setting. Nigeria's standard rate is 7.5%.
 */
export const VAT_RATE = 0.075;
export const VAT_LABEL = '7.5%';

/** VAT on a pre-VAT amount, rounded to the kobo the same way the API rounds it. */
export function vatOn(subtotal: number): number {
  return Math.round(subtotal * VAT_RATE * 100) / 100;
}

export function withVat(subtotal: number): number {
  return Math.round((subtotal + vatOn(subtotal)) * 100) / 100;
}

/** "NGN 322,500" or "NGN 107,498.93": kobo only when there are any. */
export function naira(amount: number): string {
  const hasKobo = Math.round(amount * 100) % 100 !== 0;
  return `NGN ${amount.toLocaleString('en-NG', { minimumFractionDigits: hasKobo ? 2 : 0, maximumFractionDigits: 2 })}`;
}
