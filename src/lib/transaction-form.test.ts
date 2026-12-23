import assert from "node:assert/strict";
import { test } from "node:test";
import { validateTransaction, type TransactionFields } from "./transaction-form.ts";

const context = { today: "2026-12-23", savedCents: 10000 };
const valid: TransactionFields = {
  type: "deposit",
  amount: "200,00",
  date: "2026-12-20",
};

function errorsOf(fields: Partial<TransactionFields>) {
  const result = validateTransaction({ ...valid, ...fields }, context);
  return result.ok ? {} : result.errors;
}

test("aceita um aporte válido", () => {
  assert.deepEqual(validateTransaction(valid, context), {
    ok: true,
    transaction: { type: "deposit", cents: 20000, date: "2026-12-20" },
  });
});

test("aceita data de hoje e recusa data futura ou inválida", () => {
  assert.deepEqual(errorsOf({ date: "2026-12-23" }), {});
  assert.ok(errorsOf({ date: "2026-12-24" }).date);
  assert.ok(errorsOf({ date: "" }).date);
  assert.ok(errorsOf({ date: "0026-12-20" }).date);
});

test("recusa valores vazios, inválidos ou iguais a zero", () => {
  for (const amount of ["", "abc", "-5", "0", "10.000.000.000,00"]) {
    assert.ok(errorsOf({ amount }).amount, amount);
  }
});

test("limita a retirada ao valor guardado", () => {
  assert.deepEqual(errorsOf({ type: "withdrawal", amount: "100,00" }), {});
  assert.ok(errorsOf({ type: "withdrawal", amount: "100,01" }).amount);
});
