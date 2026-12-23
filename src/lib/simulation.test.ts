import assert from "node:assert/strict";
import { test } from "node:test";
import { addMonthsToDate } from "./dates.ts";
import { calculatePlan } from "./plan.ts";
import { simulate, type Period } from "./simulation.ts";

test("soma meses a uma data", () => {
  assert.equal(addMonthsToDate("2026-12-23", 1), "2027-01-23");
  assert.equal(addMonthsToDate("2026-12-23", 12), "2027-12-23");
});

test("usa o último dia quando o mês é mais curto", () => {
  assert.equal(addMonthsToDate("2027-01-31", 1), "2027-02-28");
  assert.equal(addMonthsToDate("2027-12-31", 2), "2028-02-29");
  assert.equal(addMonthsToDate("2027-01-31", 2), "2027-03-31");
});

test("calcula quando a meta seria alcançada", () => {
  const input = {
    remainingCents: 100000,
    period: "month" as const,
    today: "2026-12-23",
  };
  assert.deepEqual(simulate({ ...input, amountCents: 25000 }), {
    count: 4,
    date: "2027-04-23",
  });
  // O que sobra depois do terceiro mês pede mais um mês.
  assert.equal(simulate({ ...input, amountCents: 33333 })?.count, 4);
  assert.equal(simulate({ ...input, amountCents: 500000 })?.count, 1);
});

test("simula também por dia e por semana", () => {
  const input = { remainingCents: 100000, today: "2026-12-23" };
  assert.deepEqual(simulate({ ...input, amountCents: 5000, period: "day" }), {
    count: 20,
    date: "2027-01-12",
  });
  assert.deepEqual(simulate({ ...input, amountCents: 33334, period: "week" }), {
    count: 3,
    date: "2027-01-13",
  });
});

test("não mostra datas a mais de 100 anos", () => {
  const input = { amountCents: 1, today: "2026-12-23" };
  const limits: [Period, number][] = [["day", 36500], ["week", 5200], ["month", 1200]];
  for (const [period, limit] of limits) {
    const at = (remainingCents: number) =>
      simulate({ ...input, period, remainingCents });
    assert.equal(at(limit)?.count, limit);
    assert.equal(at(limit + 1), null);
  }
});

test("a data simulada, usada como prazo, pede no máximo o valor informado", () => {
  for (const today of ["2026-12-23", "2027-01-31", "2028-02-29"]) {
    for (const amountCents of [777, 5000, 33333, 49999]) {
      const result = simulate({
        remainingCents: 100000,
        amountCents,
        period: "month",
        today,
      });
      assert.ok(result);
      const plan = calculatePlan({
        targetCents: 100000,
        savedCents: 0,
        deadline: result.date,
        today,
      });
      assert.equal(plan.status, "active");
      if (plan.status !== "active") return;
      assert.equal(plan.months, result.count);
      assert.ok(plan.monthlyCents <= amountCents);
    }
  }
});
