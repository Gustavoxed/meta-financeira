import assert from "node:assert/strict";
import { test } from "node:test";
import { nextVisit, parseUtm, type Utm, type Visit } from "./utm.ts";

const MINUTE = 60 * 1000;
const NOW = 1_800_000_000_000;
const instagram: Utm = { utm_source: "instagram", utm_campaign: "natal" };
const previous: Visit = {
  id: "anterior",
  utm: instagram,
  lastSeen: NOW - 5 * MINUTE,
  converted: false,
};

const next = (changes: { previous?: Visit | null; utm?: Utm }) =>
  nextVisit({ previous, utm: {}, now: NOW, newId: () => "nova", ...changes });

test("lê só os parâmetros UTM preenchidos", () => {
  assert.deepEqual(
    parseUtm("?utm_source=instagram&utm_campaign=Ano%20Novo&utm_term=%20&ref=x"),
    { utm_source: "instagram", utm_campaign: "Ano Novo" },
  );
  assert.deepEqual(parseUtm(""), {});
  assert.equal(parseUtm(`?utm_source=${"a".repeat(500)}`).utm_source?.length, 200);
});

test("o primeiro acesso é uma nova visita", () => {
  assert.deepEqual(next({ previous: null, utm: instagram }), {
    visit: { id: "nova", utm: instagram, lastSeen: NOW, converted: false },
    isNew: true,
  });
});

test("recarregar a página não conta outra visita", () => {
  const { visit, isNew } = next({ utm: instagram });
  assert.equal(isNew, false);
  assert.equal(visit.id, "anterior");
  assert.equal(visit.lastSeen, NOW);
  assert.equal(next({}).isNew, false);
});

test("chegar por outra campanha conta uma nova visita", () => {
  const { visit, isNew } = next({ utm: { utm_source: "google" } });
  assert.equal(isNew, true);
  assert.deepEqual(visit.utm, { utm_source: "google" });
});

test("voltar depois de 30 minutos mantém a origem até o cadastro da meta", () => {
  const old = { ...previous, lastSeen: NOW - 30 * MINUTE };
  const returning = next({ previous: old });
  assert.equal(returning.isNew, true);
  assert.deepEqual(returning.visit.utm, instagram);

  const afterGoal = next({ previous: { ...old, converted: true } });
  assert.equal(afterGoal.isNew, true);
  assert.deepEqual(afterGoal.visit.utm, {});
});
