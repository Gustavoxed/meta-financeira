"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AccountInvite } from "@/components/account-invite";
import { LoadError } from "@/components/load-error";
import { useAccount } from "@/lib/account";
import { formatDate, today } from "@/lib/dates";
import { listGoals, type Goal } from "@/lib/goals";
import { formatMoney } from "@/lib/money";
import { calculatePlan } from "@/lib/plan";
import { formatPercent, progressPercent } from "@/lib/progress";
import { useLoad } from "@/lib/use-load";
import { GoalForm } from "./goal-form";

function planSummary(goal: Goal): string {
  const plan = calculatePlan({ ...goal, today: today() });
  switch (plan.status) {
    case "reached":
      return "Meta atingida";
    case "overdue":
      return `Prazo vencido, faltam ${formatMoney(plan.remainingCents)}`;
    case "last-month":
      return plan.days === 1
        ? `Último dia, faltam ${formatMoney(plan.remainingCents)}`
        : `${formatMoney(plan.dailyCents)} por dia`;
    case "active":
      return `${formatMoney(plan.monthlyCents)} por mês`;
  }
}

export function GoalsView() {
  const router = useRouter();
  const account = useAccount();
  const { state, retry } = useLoad(listGoals);
  const isVisitor = account.status === "guest" && !account.hasSession;

  useEffect(() => {
    if (isVisitor) router.replace("/criar-conta");
  }, [isVisitor, router]);

  if (isVisitor || account.status === "loading" || state.status === "loading") {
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
    <>
      {goals.length > 0 && <AccountInvite />}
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
                  className="group -mx-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 rounded-md px-3 py-4 transition-colors hover:bg-surface active:bg-line"
                >
                  <h2 className="min-w-0 font-semibold wrap-anywhere transition-colors group-hover:text-brand">
                    {goal.name}
                  </h2>
                  <p className="font-semibold tabular-nums">{planSummary(goal)}</p>
                  <p className="w-full text-sm text-muted">
                    {formatPercent(goal.savedCents, goal.targetCents)} de{" "}
                    {formatMoney(goal.targetCents)} até {formatDate(goal.deadline)}
                  </p>
                  <div
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-line"
                  >
                    <div
                      className="h-full origin-left animate-grow-x rounded-full bg-brand"
                      style={{
                        width: `${progressPercent(goal.savedCents, goal.targetCents)}%`,
                      }}
                    />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <GoalForm onSaved={(id) => router.push(`/metas/${id}`)} />
      </div>
    </>
  );
}
