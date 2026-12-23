import assert from "node:assert/strict";
import { test } from "node:test";
import {
  conversionPercent,
  describeConversion,
  describeOrigin,
  formatConversion,
} from "./conversion.ts";

test("calcula a conversão com até uma casa decimal", () => {
  assert.equal(formatConversion({ visits: 8, conversions: 3 }), "37,5%");
  assert.equal(formatConversion({ visits: 3, conversions: 1 }), "33,3%");
  assert.equal(formatConversion({ visits: 2, conversions: 2 }), "100%");
  assert.equal(formatConversion({ visits: 5, conversions: 0 }), "0%");
});

test("sem visitas não há conversão para calcular", () => {
  const empty = { visits: 0, conversions: 0 };
  assert.equal(conversionPercent(empty), 0);
  assert.equal(formatConversion(empty), "—");
  assert.equal(describeConversion(empty), "Ainda não há visitas registradas");
});

test("descreve a conversão com singular e plural", () => {
  const describe = (conversions: number, visits: number) =>
    describeConversion({ conversions, visits });
  assert.equal(describe(3, 8), "3 de 8 visitas viraram meta");
  assert.equal(describe(1, 8), "1 de 8 visitas virou meta");
  assert.equal(describe(1, 1), "1 de 1 visita virou meta");
  assert.equal(describe(0, 8), "Nenhuma de 8 visitas virou meta ainda");
});

test("identifica a origem com ou sem campanha", () => {
  const origin = { visits: 1, conversions: 0 };
  assert.deepEqual(
    describeOrigin({
      ...origin,
      source: "instagram",
      medium: "social",
      campaign: "ano-novo",
    }),
    { name: "instagram", detail: "social, ano-novo" },
  );
  assert.equal(
    describeOrigin({ ...origin, source: null, medium: null, campaign: null })
      .name,
    "Acesso direto",
  );
  assert.deepEqual(
    describeOrigin({ ...origin, source: null, medium: null, campaign: "natal" }),
    { name: "Origem não informada", detail: "natal" },
  );
});
