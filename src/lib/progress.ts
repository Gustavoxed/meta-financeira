import { addMonths, fromDayNumber, toDayNumber } from "./dates.ts";
import type { TransactionInput } from "./transaction-form.ts";

/**
 * Percentual inteiro alcançado, de 0 a 100. Arredonda para baixo, para só
 * mostrar 100% quando a meta foi mesmo atingida.
 */
export function progressPercent(savedCents: number, targetCents: number): number {
  const percent = Math.floor((savedCents * 100) / targetCents);
  return Math.min(100, Math.max(0, percent));
}

/** Texto do percentual. Não mostra 0% para quem já começou a guardar. */
export function formatPercent(savedCents: number, targetCents: number): string {
  const percent = progressPercent(savedCents, targetCents);
  return percent === 0 && savedCents > 0 ? "menos de 1%" : `${percent}%`;
}

export type BalancePoint = { date: string; cents: number };

/** Saldo ao fim de cada dia com movimentação, em ordem de data. */
export function balanceByDay(transactions: TransactionInput[]): BalancePoint[] {
  const changes = new Map<string, number>();
  for (const { type, cents, date } of transactions) {
    const change = type === "deposit" ? cents : -cents;
    changes.set(date, (changes.get(date) ?? 0) + change);
  }

  let balance = 0;
  return [...changes.keys()].sort().map((date) => {
    balance += changes.get(date) ?? 0;
    return { date, cents: balance };
  });
}

/** Saldo em uma data: o do último dia com movimentação até ela. */
export function balanceOn(points: BalancePoint[], date: string): number {
  return points.findLast((point) => point.date <= date)?.cents ?? 0;
}

export type DayTotals = {
  date: string;
  deposits: number;
  depositedCents: number;
  withdrawnCents: number;
};

/** Total depositado e retirado em cada dia de um mês no formato AAAA-MM. */
export function dailyTotals(
  transactions: TransactionInput[],
  month: string,
): DayTotals[] {
  const first = toDayNumber(`${month}-01`);
  const next = toDayNumber(`${addMonths(month, 1)}-01`);
  const days = Array.from({ length: next - first }, (_, index) => ({
    date: fromDayNumber(first + index),
    deposits: 0,
    depositedCents: 0,
    withdrawnCents: 0,
  }));

  for (const { type, cents, date } of transactions) {
    if (!date.startsWith(month)) continue;
    const day = days[Number(date.slice(8)) - 1];
    if (type === "deposit") {
      day.deposits += 1;
      day.depositedCents += cents;
    } else {
      day.withdrawnCents += cents;
    }
  }
  return days;
}

/** Marcas do eixo, de zero até cobrir o maior valor, em números redondos. */
export function axisTicks(maxCents: number, count = 4): number[] {
  const rough = Math.max(maxCents, 100) / count;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step =
    [1, 2, 2.5, 5, 10]
      .map((factor) => factor * magnitude)
      .find((candidate) => candidate >= rough) ?? 10 * magnitude;
  const length = Math.ceil(maxCents / step) + 1;
  return Array.from({ length: Math.max(length, 2) }, (_, index) => index * step);
}
