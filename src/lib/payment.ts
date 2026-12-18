import "server-only";

export function paymentDetails() {
  const iban = process.env.PAYMENT_IBAN?.trim();
  if (!iban) return null;
  return {
    holder: process.env.PAYMENT_HOLDER?.trim() || null,
    iban: iban.replace(/\s+/g, "").replace(/(.{4})/g, "$1 ").trim(),
    bic: process.env.PAYMENT_BIC?.trim() || null,
  };
}
