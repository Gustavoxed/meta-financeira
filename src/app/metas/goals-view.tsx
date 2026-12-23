"use client";

import { useEffect, useState } from "react";
import { formatDate } from "@/lib/dates";
import { listGoals, type Goal } from "@/lib/goals";
import { formatMoney } from "@/lib/money";
import { GoalForm } from "./goal-form";

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; goals: Goal[] };

export function GoalsView() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    listGoals().then(
      (goals) => active && setState({ status: "ready", goals }),
      () => active && setState({ status: "error" }),
    );
    return () => {
      active = false;
    };
  }, [attempt]);

  if (state.status === "loading") {
    return (
      <p role="status" className="mt-8 text-muted">
        Carregando suas metas…
      </p>
    );
  }

  if (state.status === "error") {
    return (
      <div role="alert" className="mt-8">
        <p>Não foi possível carregar suas metas. Verifique sua conexão.</p>
        <button
          type="button"
          className="mt-4 font-semibold text-brand underline underline-offset-4"
          onClick={() => {
            setState({ status: "loading" });
            setAttempt((current) => current + 1);
          }}
        >
          Tentar de novo
        </button>
      </div>
    );
  }

  const { goals } = state;
  return (
    <div className="mt-8 grid items-start gap-10 md:grid-cols-[1fr_20rem]">
      {goals.length === 0 ? (
        <p className="text-muted">
          Você ainda não tem metas. Preencha o formulário para criar a primeira.
        </p>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {goals.map((goal) => (
            <li
              key={goal.id}
              className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4"
            >
              <h2 className="min-w-0 font-semibold wrap-anywhere">{goal.name}</h2>
              <p className="font-semibold tabular-nums">
                {formatMoney(goal.targetCents)}
              </p>
              <p className="w-full text-sm text-muted">
                Até {formatDate(goal.deadline)}
              </p>
            </li>
          ))}
        </ul>
      )}
      <GoalForm
        onCreated={(goal) =>
          setState((current) => ({
            status: "ready",
            goals: [goal, ...(current.status === "ready" ? current.goals : [])],
          }))
        }
      />
    </div>
  );
}
