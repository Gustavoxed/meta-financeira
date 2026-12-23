import assert from "node:assert/strict";
import { test } from "node:test";
import { calculatePlan } from "./plan.ts";

const base = {
  targetCents: 500000,
  savedCents: 0,
  today: "2026-12-23",
  deadline: "2027-12-23",
};

test("divide o que falta pelos meses restantes", () => {
  assert.deepEqual(calculatePlan({ ...base, savedCents: 20000 }), {
    status: "active",
    remainingCents: 480000,
    days: 365,
    dailyCents: 1316,
    weeks: 53,
    weeklyCents: 9057,
    months: 12,
    monthlyCents: 40000,
  });
});

test("conta os dias que sobram como mais um mês", () => {
  const months = (deadline: string, today = base.today) => {
    const plan = calculatePlan({ ...base, deadline, today });
    return plan.status === "active" ? plan.months : plan.status;
  };
  assert.equal(months("2027-12-01"), 12);
  assert.equal(months("2027-12-24"), 13);
  assert.equal(months("2027-01-23"), 1);
  assert.equal(months("2027-01-24"), 2);
  assert.equal(months("2027-03-30", "2027-01-31"), 2);
});

test("o valor mensal sempre cobre o que falta", () => {
  const plan = calculatePlan({ ...base, targetCents: 10000, deadline: "2027-03-23" });
  assert.equal(plan.status, "active");
  if (plan.status !== "active") return;
  assert.equal(plan.monthlyCents, 3334);
  assert.ok(plan.monthlyCents * plan.months >= plan.remainingCents);
});

test("menos de um mês restante divide por dia e por semana", () => {
  // R$ 1.000 em 20 dias: duas semanas completas e mais uma parcial.
  assert.deepEqual(
    calculatePlan({ ...base, targetCents: 100000, deadline: "2027-01-12" }),
    {
      status: "last-month",
      remainingCents: 100000,
      days: 20,
      dailyCents: 5000,
      weeks: 3,
      weeklyCents: 33334,
    },
  );
});

test("no dia do prazo e na véspera, pede tudo de uma vez", () => {
  for (const deadline of ["2026-12-23", "2026-12-24"]) {
    const plan = calculatePlan({ ...base, deadline });
    assert.equal(plan.status, "last-month");
    if (plan.status !== "last-month") return;
    assert.equal(plan.days, 1);
    assert.equal(plan.dailyCents, 500000);
    assert.equal(plan.weeklyCents, 500000);
  }
});

test("sete dias são uma semana, oito já contam como duas", () => {
  const weeks = (deadline: string) => {
    const plan = calculatePlan({ ...base, deadline });
    return plan.status === "last-month" ? plan.weeks : plan.status;
  };
  assert.equal(weeks("2026-12-30"), 1);
  assert.equal(weeks("2026-12-31"), 2);
});

test("identifica prazo vencido", () => {
  assert.deepEqual(calculatePlan({ ...base, deadline: "2026-12-22" }), {
    status: "overdue",
    remainingCents: 500000,
  });
});

test("identifica meta atingida, mesmo depois do prazo", () => {
  assert.deepEqual(calculatePlan({ ...base, savedCents: 500000 }), { status: "reached" });
  assert.deepEqual(
    calculatePlan({ ...base, savedCents: 600000, deadline: "2026-01-01" }),
    { status: "reached" },
  );
});
