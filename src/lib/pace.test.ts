import assert from "node:assert/strict";
import { test } from "node:test";
import { calculatePace } from "./pace.ts";

// R$ 1.200 em 12 meses: R$ 100 por mês.
const goal = {
  targetCents: 120000,
  savedCents: 0,
  createdOn: "2026-01-10",
  deadline: "2027-01-10",
};

function pace(today: string, savedCents: number, changes = {}) {
  return calculatePace({ ...goal, today, savedCents, ...changes });
}

test("não acusa atraso antes de o primeiro mês terminar", () => {
  assert.deepEqual(pace("2026-01-10", 0), { status: "on-track" });
  assert.deepEqual(pace("2026-02-09", 0), { status: "on-track" });
});

test("acusa atraso quando um mês termina sem o valor planejado", () => {
  assert.deepEqual(pace("2026-02-10", 0), {
    status: "behind",
    differenceCents: 10000,
    expectedCents: 10000,
  });
  assert.deepEqual(pace("2026-04-15", 25000), {
    status: "behind",
    differenceCents: 5000,
    expectedCents: 30000,
  });
});

test("fica em dia entre a parcela do mês anterior e a do mês atual", () => {
  assert.deepEqual(pace("2026-04-15", 30000), { status: "on-track" });
  assert.deepEqual(pace("2026-04-15", 40000), { status: "on-track" });
});

test("fica adiantada ao passar da parcela do mês atual", () => {
  assert.deepEqual(pace("2026-04-15", 40001), {
    status: "ahead",
    differenceCents: 1,
  });
  assert.deepEqual(pace("2026-01-10", 50000), {
    status: "ahead",
    differenceCents: 40000,
  });
});

test("nunca planeja mais que o objetivo", () => {
  assert.deepEqual(pace("2027-01-10", 110000), {
    status: "behind",
    differenceCents: 10000,
    expectedCents: 120000,
  });
  // R$ 100 em 3 meses: a parcela é arredondada para cima, para R$ 33,34.
  assert.deepEqual(
    pace("2026-04-10", 9999, { targetCents: 10000, deadline: "2026-04-10" }),
    { status: "behind", differenceCents: 1, expectedCents: 10000 },
  );
});

test("não compara metas atingidas, vencidas ou com menos de um mês", () => {
  assert.equal(pace("2026-04-15", 120000), null);
  assert.equal(pace("2027-01-11", 50000), null);
  assert.equal(pace("2026-01-20", 0, { deadline: "2026-01-30" }), null);
});

test("funciona se o relógio estiver antes da data de criação", () => {
  assert.deepEqual(pace("2026-01-09", 0), { status: "on-track" });
});
