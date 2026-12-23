"use client";

import { useState, type FormEvent } from "react";
import { Field } from "@/components/field";
import { useAccount } from "@/lib/account";
import { today } from "@/lib/dates";
import { validateGoal, type GoalErrors, type GoalFields } from "@/lib/goal-form";
import { createGoal } from "@/lib/goals";

export function GoalForm({ onCreated }: { onCreated: (id: string) => void }) {
  const account = useAccount();
  const [errors, setErrors] = useState<GoalErrors>({});
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const fields: GoalFields = {
      name: String(data.get("name") ?? ""),
      target: String(data.get("target") ?? ""),
      deadline: String(data.get("deadline") ?? ""),
    };

    setFailed(false);
    const result = validateGoal(fields, today());
    if (!result.ok) {
      setErrors(result.errors);
      const firstInvalid = (["name", "target", "deadline"] as const).find(
        (field) => result.errors[field],
      );
      if (firstInvalid) {
        form.querySelector<HTMLInputElement>(`[name=${firstInvalid}]`)?.focus();
      }
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      const id = await createGoal(result.goal);
      form.reset();
      onCreated(id);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-labelledby="new-goal-title"
      className="grid gap-4 rounded-lg bg-surface p-5"
    >
      <h2 id="new-goal-title" className="text-lg font-semibold">
        Nova meta
      </h2>
      <Field
        name="name"
        label="Nome da meta"
        placeholder="Viagem"
        autoComplete="off"
        error={errors.name}
      />
      <Field
        name="target"
        label="Quanto quer juntar (R$)"
        placeholder="5.000,00"
        inputMode="decimal"
        autoComplete="off"
        error={errors.target}
      />
      <Field
        name="deadline"
        label="Até quando"
        type="date"
        error={errors.deadline}
      />
      <button
        type="submit"
        disabled={saving}
        className="btn h-11 rounded-md bg-brand px-4 font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
      >
        {saving ? "Salvando…" : "Criar meta"}
      </button>
      <p role="alert" className="text-sm text-danger empty:hidden">
        {failed && "Não foi possível salvar a meta. Tente de novo."}
      </p>
      {account.status === "guest" && (
        <p className="text-sm text-muted">
          Não precisa de conta para começar. Sem ela, suas metas ficam só neste
          navegador.
        </p>
      )}
    </form>
  );
}
