import assert from "node:assert/strict";
import { test } from "node:test";
import { accountErrorMessage, validateCredentials } from "./account-form.ts";

test("aceita e-mail e senha válidos e remove espaços do e-mail", () => {
  assert.deepEqual(
    validateCredentials(
      { email: " ana@exemplo.com ", password: " 1234567" },
      "sign-up",
    ),
    {
      ok: true,
      credentials: { email: "ana@exemplo.com", password: " 1234567" },
    },
  );
});

test("aponta os campos vazios ou inválidos", () => {
  assert.deepEqual(validateCredentials({ email: "", password: "" }, "sign-in"), {
    ok: false,
    errors: { email: "Digite seu e-mail.", password: "Digite sua senha." },
  });
  for (const email of ["ana", "ana@exemplo", "ana @exemplo.com"]) {
    assert.equal(
      validateCredentials({ email, password: "12345678" }, "sign-in").ok,
      false,
    );
  }
});

test("exige o tamanho mínimo da senha só ao criar a conta", () => {
  const fields = { email: "ana@exemplo.com", password: "1234567" };
  assert.equal(validateCredentials(fields, "sign-up").ok, false);
  assert.equal(validateCredentials(fields, "sign-in").ok, true);
});

test("explica as recusas conhecidas e tem um aviso geral", () => {
  assert.match(accountErrorMessage("invalid_credentials"), /incorretos/);
  assert.match(accountErrorMessage("email_exists"), /Já existe/);
  assert.match(accountErrorMessage(undefined), /tente de novo/);
});
