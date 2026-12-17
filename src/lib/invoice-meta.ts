export const MAX_PDF_MB = 4;

const MAX_CENTS = 100_000_000;

export function parseAmount(value: string) {
  const text = value.replace(/[€\s]/g, "");
  const match =
    text.match(/^(\d+)(?:[.,](\d{1,2}))?$/) ?? text.match(/^(\d{1,3}(?:\.\d{3})+)(?:,(\d{1,2}))?$/) ?? text.match(/^(\d{1,3}(?:,\d{3})+)(?:\.(\d{1,2}))?$/);
  if (!match) return null;
  const cents = Number(match[1].replace(/[.,]/g, "")) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  return cents > 0 && cents <= MAX_CENTS ? cents : null;
}

const money = new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR" });

export function formatMoney(cents: number) {
  return money.format(cents / 100);
}
