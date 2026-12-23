import assert from "node:assert/strict";
import { test } from "node:test";
import { formatDate, isValidDate, today } from "./dates.ts";
import { validateGoal, type GoalFields } from "./goal-form.ts";
import { MAX_CENTS, formatMoney, formatMoneyInput, parseMoney } from "./money.ts";

const TODAY = "2026-12-23";
const valid: GoalFields = {
  name: "Viagem",
  target: "5.000,00",
  deadline: "2027-12-01",
};

function errorsOf(fields: Partial<GoalFields>) {
  const result = validateGoal({ ...valid, ...fields }, TODAY);
  return result.ok ? {} : result.errors;
}

test("lê valores no formato brasileiro", () => {
  const cases: [string, number][] = [
    ["5.000,00", 500000],
    ["R$ 5.000", 500000],
    ["5000", 500000],
    ["5000,5", 500050],
    ["5000.50", 500050],
    ["1.234.567,89", 123456789],
    ["0,29", 29],
  ];
  for (const [text, cents] of cases) assert.equal(parseMoney(text), cents, text);
});

test("recusa valores ambíguos ou inválidos", () => {
  for (const text of ["", "abc", "-10", "1,234.56", "5.0000", "10,999", "1e5"]) {
    assert.equal(parseMoney(text), null, text);
  }
});

test("formata valores em reais", () => {
  assert.equal(formatMoney(500050).replace(/\s/g, " "), "R$ 5.000,50");
});

test("preenche o campo com um valor que pode ser lido de volta", () => {
  assert.equal(formatMoneyInput(500050), "5.000,50");
  for (const cents of [1, 29, 100, 99999, 500000, 123456789, MAX_CENTS]) {
    assert.equal(parseMoney(formatMoneyInput(cents)), cents);
  }
});

test("trata datas sem mudar o dia", () => {
  assert.equal(today(new Date(2026, 11, 23, 23, 59)), "2026-12-23");
  assert.equal(formatDate("2027-12-01"), "01/12/2027");
  assert.equal(isValidDate("2028-02-29"), true);
  assert.equal(isValidDate("2027-02-29"), false);
  assert.equal(isValidDate("12027-01-01"), false);
});

test("aceita uma meta válida e remove espaços do nome", () => {
  assert.deepEqual(validateGoal({ ...valid, name: "  Viagem " }, TODAY), {
    ok: true,
    goal: { name: "Viagem", targetCents: 500000, deadline: "2027-12-01" },
  });
});

test("recusa campos inválidos", () => {
  assert.ok(errorsOf({ name: "   " }).name);
  assert.ok(errorsOf({ name: "a".repeat(81) }).name);
  assert.ok(errorsOf({ target: "" }).target);
  assert.ok(errorsOf({ target: "0,00" }).target);
  assert.ok(errorsOf({ target: "10.000.000.000,00" }).target);
  assert.ok(errorsOf({ deadline: "" }).deadline);
  assert.ok(errorsOf({ deadline: "2020-01-01" }).deadline);
  assert.ok(errorsOf({ deadline: TODAY }).deadline);
  assert.deepEqual(errorsOf({ deadline: "2026-12-24" }), {});
});

test("na edição, aceita manter um prazo que já passou", () => {
  const expired = { ...valid, deadline: "2026-12-01" };
  assert.equal(validateGoal(expired, TODAY, "2026-12-01").ok, true);
  assert.equal(validateGoal(expired, TODAY, "2026-11-30").ok, false);
});
