"use client";

import { useState } from "react";

type ConfirmDeleteProps = {
  /** Texto do botão, como "Excluir meta". */
  label: string;
  /** Descrição completa para leitores de tela. */
  description: string;
  question: string;
  onConfirm: () => Promise<void>;
  errorMessage: (error: unknown) => string;
};

/** Botão de exclusão que pede confirmação no próprio lugar. */
export function ConfirmDelete(props: ConfirmDeleteProps) {
  const { label, description, question, onConfirm, errorMessage } = props;
  const [step, setStep] = useState<"idle" | "asking" | "deleting" | "canceled">(
    "idle",
  );
  const [error, setError] = useState<string>();

  async function handleConfirm() {
    setError(undefined);
    setStep("deleting");
    try {
      await onConfirm();
    } catch (cause) {
      setError(errorMessage(cause));
      setStep("canceled");
    }
  }

  const open = step === "asking" || step === "deleting";
  return (
    <div className="text-sm">
      {open ? (
        <div className="flex animate-enter flex-wrap items-center gap-x-4 gap-y-1">
          <span>{question}</span>
          <button
            type="button"
            disabled={step === "deleting"}
            onClick={handleConfirm}
            className="py-1 font-semibold text-danger underline underline-offset-4 disabled:opacity-60"
          >
            {step === "deleting" ? "Excluindo…" : "Sim, excluir"}
          </button>
          <button
            type="button"
            autoFocus
            disabled={step === "deleting"}
            onClick={() => setStep("canceled")}
            className="py-1 font-medium underline underline-offset-4 disabled:opacity-60"
          >
            Cancelar
          </button>
        </div>
      ) : (
        <button
          type="button"
          autoFocus={step === "canceled"}
          aria-label={description}
          onClick={() => {
            setError(undefined);
            setStep("asking");
          }}
          className="py-1 text-muted underline-offset-4 hover:text-danger hover:underline"
        >
          {label}
        </button>
      )}
      <p role="alert" className="text-danger empty:hidden">
        {error}
      </p>
    </div>
  );
}
