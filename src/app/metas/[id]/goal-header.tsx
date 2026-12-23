"use client";

import { useState } from "react";
import { formatDate } from "@/lib/dates";
import type { Goal } from "@/lib/goals";
import { GoalForm } from "../goal-form";

type GoalHeaderProps = { goal: Goal; onSaved: () => void };

/** Nome e prazo da meta, com o formulário de edição no próprio lugar. */
export function GoalHeader({ goal, onSaved }: GoalHeaderProps) {
  const [step, setStep] = useState<"idle" | "editing" | "closed">("idle");

  return (
    <>
      <header className="mt-4 mb-8 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-bold tracking-tight wrap-anywhere">
            {goal.name}
          </h1>
          <p className="mt-1 text-muted">Prazo: {formatDate(goal.deadline)}</p>
        </div>
        {step !== "editing" && (
          <button
            type="button"
            autoFocus={step === "closed"}
            onClick={() => setStep("editing")}
            className="btn h-11 rounded-md border border-brand px-4 font-semibold text-brand hover:bg-surface"
          >
            Editar meta
          </button>
        )}
      </header>
      {step === "editing" && (
        <div className="mb-8 max-w-md animate-enter">
          <GoalForm
            goal={goal}
            onSaved={() => {
              setStep("closed");
              onSaved();
            }}
            onCancel={() => setStep("closed")}
          />
        </div>
      )}
    </>
  );
}
