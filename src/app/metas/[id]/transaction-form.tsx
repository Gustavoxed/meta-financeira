"use client";

import { useState, type FormEvent } from "react";
import { Field } from "@/components/field";
import { today } from "@/lib/dates";
import {
  validateTransaction,
  type TransactionErrors,
  type TransactionFields,
} from "@/lib/transaction-form";
import { createTransaction, NegativeBalanceError } from "@/lib/transactions";

type TransactionFormProps = {
  goalId: string;
  savedCents: number;
  onSaved: () => void;
};

const TYPES = [
  { value: "deposit", label: "Aporte" },
  { value: "withdrawal", label: "Retirada" },
];

export function TransactionForm(props: TransactionFormProps) {
  const { goalId, savedCents, onSaved } = props;
  const [errors, setErrors] = useState<TransactionErrors>({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; failed: boolean }>();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const fields: TransactionFields = {
      type: String(data.get("type") ?? ""),
      amount: String(data.get("amount") ?? ""),
      date: String(data.get("date") ?? ""),
    };

    setMessage(undefined);
    const result = validateTransaction(fields, { today: today(), savedCents });
    if (!result.ok) {
      setErrors(result.errors);
      const firstInvalid = result.errors.amount ? "amount" : "date";
      form.querySelector<HTMLInputElement>(`[name=${firstInvalid}]`)?.focus();
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      await createTransaction(goalId, result.transaction);
      form.reset();
      setMessage({
        text:
          result.transaction.type === "deposit"
            ? "Aporte registrado."
            : "Retirada registrada.",
        failed: false,
      });
      onSaved();
    } catch (error) {
      setMessage({
        text:
          error instanceof NegativeBalanceError
            ? "A retirada é maior que o valor guardado. Recarregue a página para ver o saldo atual."
            : "Não foi possível registrar. Tente de novo.",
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
      aria-labelledby="new-transaction-title"
      className="grid gap-4 rounded-lg bg-surface p-5"
    >
      <h2 id="new-transaction-title" className="text-lg font-semibold">
        Registrar movimentação
      </h2>
      <fieldset className="grid grid-cols-2 gap-2">
        <legend className="mb-1 text-sm font-medium">Tipo</legend>
        {TYPES.map(({ value, label }) => (
          <label
            key={value}
            className="btn flex h-11 cursor-pointer items-center gap-2 rounded-md border border-control bg-white px-3 has-checked:border-brand has-checked:font-semibold has-checked:text-brand"
          >
            <input
              type="radio"
              name="type"
              value={value}
              defaultChecked={value === "deposit"}
              className="accent-brand"
            />
            {label}
          </label>
        ))}
      </fieldset>
      <Field
        name="amount"
        label="Valor (R$)"
        placeholder="200,00"
        inputMode="decimal"
        autoComplete="off"
        error={errors.amount}
      />
      <Field
        name="date"
        label="Data"
        type="date"
        defaultValue={today()}
        error={errors.date}
      />
      <button
        type="submit"
        disabled={saving}
        className="btn h-11 rounded-md bg-brand px-4 font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
      >
        {saving ? "Registrando…" : "Registrar"}
      </button>
      <p
        role="status"
        className={`text-sm empty:hidden ${message?.failed ? "text-danger" : "text-brand"}`}
      >
        {message?.text}
      </p>
    </form>
  );
}
