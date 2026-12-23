"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDate, today } from "@/lib/dates";
import { listGoals, type Goal } from "@/lib/goals";
import { formatMoney } from "@/lib/money";
import { calculatePlan } from "@/lib/plan";
import { formatPercent } from "@/lib/progress";
import { useLoad } from "@/lib/use-load";
import { GoalForm } from "./goal-form";
import { LoadError } from "./load-error";

function planSummary(goal: Goal): string {
  const plan = calculatePlan({ ...goal, today: today() });
  switch (plan.status) {
    case "reached":
      return "Meta atingida";
    case "overdue":
      return `Prazo vencido, faltam ${formatMoney(plan.remainingCents)}`;
    case "last-month":
      return `Último mês, faltam ${formatMoney(plan.remainingCents)}`;
    case "active":
      return `${formatMoney(plan.monthlyCents)} por mês`;
  }
}

export function GoalsView() {
  const router = useRouter();
  const { state, retry } = useLoad(listGoals);

  if (state.status === "loading") {
    return (
      <p role="status" className="mt-8 text-muted">
        Carregando suas metas…
      </p>
    );
  }

  if (state.status === "error") {
    return (
      <LoadError message="Não foi possível carregar suas metas." onRetry={retry} />
    );
  }

  const goals = state.data;
  return (
    <div className="mt-8 grid items-start gap-10 md:grid-cols-[1fr_20rem]">
      {goals.length === 0 ? (
        <p className="text-muted">
          Você ainda não tem metas. Preencha o formulário para criar a primeira.
        </p>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {goals.map((goal) => (
            <li key={goal.id}>
              <Link
                href={`/metas/${goal.id}`}
                className="group flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4"
              >
                <h2 className="min-w-0 font-semibold wrap-anywhere group-hover:text-brand">
                  {goal.name}
                </h2>
                <p className="font-semibold tabular-nums">{planSummary(goal)}</p>
                <p className="w-full text-sm text-muted">
                  {formatPercent(goal.savedCents, goal.targetCents)} de{" "}
                  {formatMoney(goal.targetCents)} até {formatDate(goal.deadline)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <GoalForm onCreated={(id) => router.push(`/metas/${id}`)} />
    </div>
  );
}
