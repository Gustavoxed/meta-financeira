"use client";

import { useId, useState, type FormEvent } from "react";
import { Field } from "@/components/field";
import { useAccount } from "@/lib/account";
import { today } from "@/lib/dates";
import { validateGoal, type GoalErrors, type GoalFields } from "@/lib/goal-form";
import { createGoal, updateGoal, type Goal } from "@/lib/goals";
import { formatMoneyInput } from "@/lib/money";

type GoalFormProps = {
  /** Meta a editar. Sem ela, o formulário cria uma nova. */
  goal?: Goal;
  onSaved: (id: string) => void;
  onCancel?: () => void;
};

export function GoalForm({ goal, onSaved, onCancel }: GoalFormProps) {
  const titleId = useId();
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
    const result = validateGoal(fields, today(), goal?.deadline);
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
      if (goal) {
        await updateGoal(goal.id, result.goal);
        onSaved(goal.id);
      } else {
        const id = await createGoal(result.goal);
        form.reset();
        onSaved(id);
      }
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
      aria-labelledby={titleId}
      className="grid gap-4 rounded-lg bg-surface p-5"
    >
      <h2 id={titleId} className="text-lg font-semibold">
        {goal ? "Editar meta" : "Nova meta"}
      </h2>
      <Field
        name="name"
        defaultValue={goal?.name}
        autoFocus={goal !== undefined}
        label="Nome da meta"
        placeholder="Viagem"
        autoComplete="off"
        error={errors.name}
      />
      <Field
        name="target"
        defaultValue={goal && formatMoneyInput(goal.targetCents)}
        label="Quanto quer juntar (R$)"
        placeholder="5.000,00"
        inputMode="decimal"
        autoComplete="off"
        error={errors.target}
      />
      <Field
        name="deadline"
        defaultValue={goal?.deadline}
        label="Até quando"
        type="date"
        error={errors.deadline}
      />
      <button
        type="submit"
        disabled={saving}
        className="btn h-11 rounded-md bg-brand px-4 font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
      >
        {saving ? "Salvando…" : goal ? "Salvar alterações" : "Criar meta"}
      </button>
      {onCancel && (
        <button
          type="button"
          disabled={saving}
          onClick={onCancel}
          className="justify-self-center py-1 font-medium underline underline-offset-4 disabled:opacity-60"
        >
          Cancelar
        </button>
      )}
      <p role="alert" className="text-sm text-danger empty:hidden">
        {failed && "Não foi possível salvar a meta. Tente de novo."}
      </p>
      {!goal && account.status === "guest" && (
        <p className="text-sm text-muted">
          Sem conta, suas metas ficam só neste navegador.
        </p>
      )}
    </form>
  );
}
