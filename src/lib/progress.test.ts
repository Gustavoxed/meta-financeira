import assert from "node:assert/strict";
import { test } from "node:test";
import { addMonths, formatMonth, fromDayNumber, toDayNumber } from "./dates.ts";
import {
  axisTicks,
  balanceByDay,
  balanceOn,
  dailyTotals,
  formatPercent,
  progressPercent,
} from "./progress.ts";
import type { TransactionInput } from "./transaction-form.ts";

// Da mais recente para a mais antiga, como no histórico.
const transactions: TransactionInput[] = [
  { type: "withdrawal", cents: 5000, date: "2026-12-20" },
  { type: "deposit", cents: 20000, date: "2026-12-18" },
  { type: "deposit", cents: 10000, date: "2026-12-18" },
  { type: "deposit", cents: 50000, date: "2026-11-28" },
];

test("calcula o percentual sem chegar a 100% antes da hora", () => {
  assert.equal(progressPercent(0, 500000), 0);
  assert.equal(progressPercent(220000, 500000), 44);
  assert.equal(progressPercent(499999, 500000), 99);
  assert.equal(progressPercent(500000, 500000), 100);
  assert.equal(progressPercent(900000, 500000), 100);
  assert.equal(formatPercent(0, 500000), "0%");
  assert.equal(formatPercent(100, 500000), "menos de 1%");
  assert.equal(formatPercent(220000, 500000), "44%");
});

test("acumula o saldo por dia, em ordem de data", () => {
  const points = balanceByDay(transactions);
  assert.deepEqual(points, [
    { date: "2026-11-28", cents: 50000 },
    { date: "2026-12-18", cents: 80000 },
    { date: "2026-12-20", cents: 75000 },
  ]);
  assert.equal(balanceOn(points, "2026-11-27"), 0);
  assert.equal(balanceOn(points, "2026-12-19"), 80000);
  assert.equal(balanceOn(points, "2027-01-01"), 75000);
});

test("soma os depósitos de cada dia do mês", () => {
  const days = dailyTotals(transactions, "2026-12");
  assert.equal(days.length, 31);
  assert.deepEqual(days[17], {
    date: "2026-12-18",
    deposits: 2,
    depositedCents: 30000,
    withdrawnCents: 0,
  });
  assert.equal(days[19].withdrawnCents, 5000);
  assert.equal(days[19].depositedCents, 0);
  assert.equal(dailyTotals([], "2028-02").length, 29);
});

test("trata viradas de mês e de ano", () => {
  assert.equal(addMonths("2026-12", 1), "2027-01");
  assert.equal(addMonths("2026-01", -1), "2025-12");
  assert.equal(formatMonth("2026-12"), "dezembro de 2026");
  assert.equal(fromDayNumber(toDayNumber("2026-12-31") + 1), "2027-01-01");
});

test("cria marcas redondas que cobrem o maior valor", () => {
  assert.deepEqual(axisTicks(500000), [0, 200000, 400000, 600000]);
  assert.deepEqual(axisTicks(1500000), [0, 500000, 1000000, 1500000]);
  for (const max of [1, 99, 100, 12345, 999_999_999_999]) {
    const ticks = axisTicks(max);
    assert.ok(ticks[ticks.length - 1] >= max, String(max));
    assert.ok(ticks.length >= 2 && ticks.length <= 5, String(max));
  }
});
