"use client";

import { useState, type ComponentProps, type FormEvent } from "react";
import { today } from "@/lib/dates";
import { validateGoal, type GoalErrors, type GoalFields } from "@/lib/goal-form";
import { createGoal, type Goal } from "@/lib/goals";

type FieldProps = ComponentProps<"input"> & {
  name: keyof GoalFields;
  label: string;
  error?: string;
};

function Field({ label, error, ...input }: FieldProps) {
  const id = `goal-${input.name}`;
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        className="mt-1 block h-11 w-full rounded-md border border-control bg-white px-3 aria-invalid:border-danger"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...input}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function GoalForm({ onCreated }: { onCreated: (goal: Goal) => void }) {
  const [errors, setErrors] = useState<GoalErrors>({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; failed: boolean }>();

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

    setMessage(undefined);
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
      const goal = await createGoal(result.goal);
      form.reset();
      onCreated(goal);
      setMessage({ text: "Meta criada.", failed: false });
    } catch {
      setMessage({
        text: "Não foi possível salvar a meta. Tente de novo.",
        failed: true,
      });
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
        className="h-11 rounded-md bg-brand px-4 font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
      >
        {saving ? "Salvando…" : "Criar meta"}
      </button>
      <p
        role="status"
        className={`text-sm empty:hidden ${message?.failed ? "text-danger" : "text-brand"}`}
      >
        {message?.text}
      </p>
      <p className="text-sm text-muted">
        Não precisa de cadastro. Suas metas ficam ligadas a este navegador.
      </p>
    </form>
  );
}
