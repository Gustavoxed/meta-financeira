import assert from "node:assert/strict";
import { test } from "node:test";
import { formatRecordedAt } from "./dates.ts";

// Horário no fuso de quem roda o teste, como o navegador faz.
const recordedAt = new Date(2026, 11, 23, 9, 5).toISOString();

test("mostra a hora do registro feito no mesmo dia", () => {
  assert.equal(formatRecordedAt("2026-12-23", recordedAt), "23/12/2026 às 09:05");
});

test("mostra as duas datas quando o registro foi feito depois", () => {
  assert.equal(
    formatRecordedAt("2026-12-10", recordedAt),
    "10/12/2026, registrado em 23/12/2026 às 09:05",
  );
});
