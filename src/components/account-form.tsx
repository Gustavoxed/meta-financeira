"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Field } from "@/components/field";
import { signIn, signUp, useAccount } from "@/lib/account";
import {
  accountErrorMessage,
  MIN_PASSWORD_LENGTH,
  validateCredentials,
  type AccountMode,
  type CredentialErrors,
} from "@/lib/account-form";

const TEXTS = {
  "sign-in": {
    title: "Entrar",
    intro: "Acesse suas metas em qualquer aparelho.",
    submit: "Entrar",
    submitting: "Entrando…",
    question: "Ainda não tem conta?",
    other: { href: "/criar-conta", label: "Criar conta" },
  },
  "sign-up": {
    title: "Criar conta",
    intro: "Crie suas metas e abra em qualquer aparelho.",
    submit: "Criar conta",
    submitting: "Criando…",
    question: "Já tem conta?",
    other: { href: "/entrar", label: "Entrar" },
  },
};

export function AccountForm({ mode }: { mode: AccountMode }) {
  const account = useAccount();
  const [errors, setErrors] = useState<CredentialErrors>({});
  const [failure, setFailure] = useState<string>();
  const [saving, setSaving] = useState(false);
  const texts = TEXTS[mode];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    setFailure(undefined);
    const result = validateCredentials(
      {
        email: String(data.get("email") ?? ""),
        password: String(data.get("password") ?? ""),
      },
      mode,
    );
    if (!result.ok) {
      setErrors(result.errors);
      const firstInvalid = result.errors.email ? "email" : "password";
      form.querySelector<HTMLInputElement>(`[name=${firstInvalid}]`)?.focus();
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      await (mode === "sign-in" ? signIn : signUp)(result.credentials);
      // Recarrega tudo, para as telas mostrarem os dados da conta.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/metas");
    } catch (error) {
      setFailure(accountErrorMessage((error as { code?: string }).code));
      setSaving(false);
    }
  }

  if (account.status === "member" && !saving) {
    return (
      <>
        <h1 className="font-display text-3xl font-bold tracking-tight">
          Você já entrou
        </h1>
        <p className="mt-2 text-muted wrap-anywhere">
          Conta: {account.email}. Para usar outra, saia primeiro.
        </p>
        <Link
          href="/metas"
          className="btn mt-6 inline-block rounded-md bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-dark"
        >
          Ver minhas metas
        </Link>
      </>
    );
  }

  return (
    <>
      <h1 className="font-display text-3xl font-bold tracking-tight">
        {texts.title}
      </h1>
      <p className="mt-2 text-muted">
        {texts.intro}
        {account.status === "guest" &&
          account.hasSession &&
          " O que você já cadastrou neste navegador vai junto."}
      </p>
      <form
        noValidate
        method="post"
        onSubmit={handleSubmit}
        className="mt-6 grid gap-4 rounded-lg bg-surface p-5"
      >
        <Field
          name="email"
          label="E-mail"
          type="email"
          autoComplete="email"
          error={errors.email}
        />
        <Field
          name="password"
          label={
            mode === "sign-up"
              ? `Senha (mínimo de ${MIN_PASSWORD_LENGTH} caracteres)`
              : "Senha"
          }
          type="password"
          autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
          error={errors.password}
        />
        <button
          type="submit"
          disabled={saving}
          className="btn h-11 rounded-md bg-brand px-4 font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {saving ? texts.submitting : texts.submit}
        </button>
        <p role="alert" className="text-sm text-danger empty:hidden">
          {failure}
        </p>
      </form>
      <p className="mt-5">
        {texts.question}{" "}
        <Link
          href={texts.other.href}
          className="font-semibold text-brand underline underline-offset-4 hover:text-brand-dark"
        >
          {texts.other.label}
        </Link>
      </p>
    </>
  );
}
