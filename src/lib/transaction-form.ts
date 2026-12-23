import { isValidDate } from "./dates.ts";
import { formatMoney, MAX_CENTS, parseMoney } from "./money.ts";

export type TransactionType = "deposit" | "withdrawal";

export type TransactionInput = {
  type: TransactionType;
  cents: number;
  /** Data no formato AAAA-MM-DD. */
  date: string;
};

export type TransactionFields = { type: string; amount: string; date: string };
export type TransactionErrors = { amount?: string; date?: string };

type Result =
  | { ok: true; transaction: TransactionInput }
  | { ok: false; errors: TransactionErrors };

const OLDEST_DATE = "2000-01-01";

export function validateTransaction(
  fields: TransactionFields,
  { today, savedCents }: { today: string; savedCents: number },
): Result {
  const errors: TransactionErrors = {};
  const type: TransactionType =
    fields.type === "withdrawal" ? "withdrawal" : "deposit";

  const cents = parseMoney(fields.amount);
  if (!fields.amount.trim()) {
    errors.amount = "Informe o valor.";
  } else if (cents === null) {
    errors.amount = "Digite um valor como 200,00.";
  } else if (cents === 0) {
    errors.amount = "O valor precisa ser maior que zero.";
  } else if (cents > MAX_CENTS) {
    errors.amount = "Esse valor é alto demais.";
  } else if (type === "withdrawal" && cents > savedCents) {
    errors.amount = `Você tem ${formatMoney(savedCents)} guardados nesta meta.`;
  }

  if (!isValidDate(fields.date) || fields.date < OLDEST_DATE) {
    errors.date = "Informe uma data válida.";
  } else if (fields.date > today) {
    errors.date = "A data não pode ser no futuro.";
  }

  if (cents === null || Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }
  return { ok: true, transaction: { type, cents, date: fields.date } };
}
