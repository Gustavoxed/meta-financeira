// Valores são tratados em centavos (números inteiros) para evitar erros de
// arredondamento, como 0,1 + 0,2 = 0,30000000000000004.

/** Maior valor aceito pela coluna numeric(12, 2) do banco. */
export const MAX_CENTS = 999_999_999_999;

const WITH_THOUSANDS = /^\d{1,3}(\.\d{3})+(,\d{1,2})?$/;
const PLAIN = /^\d+([.,]\d{1,2})?$/;

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

/** Converte textos como "5.000,00", "5000" ou "R$ 5.000" em centavos. */
export function parseMoney(text: string): number | null {
  const value = text.replace(/^\s*R\$/i, "").trim();

  let normalized: string;
  if (WITH_THOUSANDS.test(value)) {
    normalized = value.replaceAll(".", "").replace(",", ".");
  } else if (PLAIN.test(value)) {
    normalized = value.replace(",", ".");
  } else {
    return null;
  }

  const [whole, fraction = ""] = normalized.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}

const compactCurrency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  notation: "compact",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatMoney(cents: number): string {
  return currency.format(cents / 100);
}

const decimal = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2 });

/** Formato para preencher campos de valor, como "5.000,00". */
export function formatMoneyInput(cents: number): string {
  return decimal.format(cents / 100);
}

/** Formato curto para eixos de gráficos, como "R$ 15 mil". */
export function formatMoneyShort(cents: number): string {
  return compactCurrency.format(cents / 100);
}
