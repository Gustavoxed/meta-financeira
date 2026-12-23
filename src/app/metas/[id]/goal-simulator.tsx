"use client";

import { useState } from "react";
import { Field } from "@/components/field";
import { formatDate, today } from "@/lib/dates";
import { updateGoal, type Goal } from "@/lib/goals";
import { formatMoney, parseMoney } from "@/lib/money";
import { simulate } from "@/lib/simulation";

type GoalSimulatorProps = {
  goal: Goal;
  remainingCents: number;
  onSaved: () => void;
};

/** Mostra quando a meta seria alcançada com outro valor por mês. */
export function GoalSimulator(props: GoalSimulatorProps) {
  const { goal, remainingCents, onSaved } = props;
  const [text, setText] = useState("");
  // O erro só aparece ao sair do campo, para não interromper a digitação.
  const [leftField, setLeftField] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const monthlyCents = parseMoney(text);
  const error = leftField && text.trim() ? amountError(monthlyCents) : undefined;
  const result = monthlyCents
    ? simulate({ remainingCents, monthlyCents, today: today() })
    : undefined;

  async function handleUseDate(deadline: string) {
    setFailed(false);
    setSaving(true);
    try {
      const { name, targetCents } = goal;
      await updateGoal(goal.id, { name, targetCents, deadline });
      onSaved();
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      aria-labelledby="simulator-title"
      className="mt-10 grid gap-x-10 gap-y-5 rounded-lg bg-surface p-5 md:grid-cols-[20rem_1fr]"
    >
      <div>
        <h2 id="simulator-title" className="mb-4 text-lg font-semibold">
          E se eu guardar outro valor?
        </h2>
        <Field
          label="Quanto consegue guardar por mês (R$)"
          placeholder="300,00"
          inputMode="decimal"
          autoComplete="off"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setLeftField(false);
            setFailed(false);
          }}
          onBlur={() => setLeftField(true)}
          error={error}
        />
      </div>
      <div className="self-center">
        <div role="status">
          {result === undefined && (
            <p className="text-muted">
              Digite um valor para ver quando você alcançaria a meta.
            </p>
          )}
          {result === null && (
            <p>Com esse valor, levaria mais de 100 anos. Tente um valor maior.</p>
          )}
          {result && monthlyCents && (
            <>
              <p>Guardando {formatMoney(monthlyCents)} por mês, você chega lá em</p>
              <p className="mt-1 font-display text-3xl font-bold tracking-tight tabular-nums">
                {formatDate(result.date)}
              </p>
              <p className="mt-1 text-muted">
                Daqui a {result.months === 1 ? "1 mês" : `${result.months} meses`}.{" "}
                {compareWithDeadline(result.date, goal.deadline)}
              </p>
            </>
          )}
        </div>
        {result && result.date !== goal.deadline && (
          <button
            type="button"
            disabled={saving}
            onClick={() => handleUseDate(result.date)}
            className="btn mt-4 min-h-11 rounded-md border border-brand px-4 py-2 font-semibold text-brand hover:bg-brand hover:text-white disabled:opacity-60"
          >
            {saving ? "Salvando…" : "Usar esta data como prazo"}
          </button>
        )}
        <p role="alert" className="mt-2 text-sm text-danger empty:hidden">
          {failed && "Não foi possível mudar o prazo. Tente de novo."}
        </p>
      </div>
    </section>
  );
}

function amountError(cents: number | null): string | undefined {
  if (cents === null) return "Digite um valor como 300,00.";
  if (cents === 0) return "O valor precisa ser maior que zero.";
}

function compareWithDeadline(date: string, deadline: string): string {
  if (date === deadline) return "É exatamente o seu prazo.";
  const side = date < deadline ? "antes" : "depois";
  return `Fica ${side} do seu prazo, que é ${formatDate(deadline)}.`;
}
