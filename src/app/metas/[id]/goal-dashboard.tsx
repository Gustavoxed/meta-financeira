"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { ConfirmDelete } from "@/components/confirm-delete";
import { formatDate, today } from "@/lib/dates";
import { deleteGoal, getGoal, type Goal } from "@/lib/goals";
import { formatMoney } from "@/lib/money";
import { calculatePlan, type Plan } from "@/lib/plan";
import { formatPercent, progressPercent } from "@/lib/progress";
import { useLoad } from "@/lib/use-load";
import { LoadError } from "../load-error";
import { DepositsChart } from "./deposits-chart";
import { EvolutionChart } from "./evolution-chart";
import { TransactionForm } from "./transaction-form";
import { TransactionHistory } from "./transaction-history";

export function GoalDashboard({ id }: { id: string }) {
  const router = useRouter();
  const { state, retry, refresh } = useLoad(
    useCallback(() => getGoal(id), [id]),
  );

  if (state.status === "loading") {
    return (
      <p role="status" className="mt-8 text-muted">
        Carregando o painel…
      </p>
    );
  }

  if (state.status === "error") {
    return (
      <LoadError message="Não foi possível carregar o painel." onRetry={retry} />
    );
  }

  const goal = state.data;
  if (!goal) {
    return (
      <div className="mt-8">
        <h1 className="text-3xl font-bold tracking-tight">Meta não encontrada</h1>
        <p className="mt-3 max-w-xl text-muted">
          Ela pode ter sido criada em outro navegador. As metas só aparecem no
          navegador em que foram cadastradas.
        </p>
      </div>
    );
  }

  const plan = calculatePlan({ ...goal, today: today() });
  return (
    <>
      <header className="mt-4">
        <h1 className="text-3xl font-bold tracking-tight wrap-anywhere">
          {goal.name}
        </h1>
        <p className="mt-1 text-muted">Prazo: {formatDate(goal.deadline)}</p>
      </header>
      <PlanHighlight plan={plan} goal={goal} />
      <dl className="mt-6 grid gap-6 border-y border-line py-6 sm:grid-cols-3">
        <Figure label="Guardado" cents={goal.savedCents} />
        <Figure
          label="Falta"
          cents={plan.status === "reached" ? 0 : plan.remainingCents}
        />
        <Figure label="Objetivo" cents={goal.targetCents} />
      </dl>
      {goal.transactions.length > 0 && (
        <div className="mt-10 grid gap-10 md:grid-cols-2">
          <EvolutionChart
            transactions={goal.transactions}
            targetCents={goal.targetCents}
            today={today()}
          />
          <DepositsChart transactions={goal.transactions} today={today()} />
        </div>
      )}
      <div className="mt-10 grid items-start gap-10 md:grid-cols-[20rem_1fr]">
        <TransactionForm
          goalId={goal.id}
          savedCents={goal.savedCents}
          onSaved={refresh}
        />
        <TransactionHistory
          transactions={goal.transactions}
          onDeleted={refresh}
        />
      </div>
      <div className="mt-12 border-t border-line pt-4">
        <ConfirmDelete
          label="Excluir meta"
          description={`Excluir a meta ${goal.name}`}
          question="Excluir a meta e todas as movimentações dela?"
          errorMessage={() => "Não foi possível excluir a meta. Tente de novo."}
          onConfirm={async () => {
            await deleteGoal(goal.id);
            router.replace("/metas");
          }}
        />
      </div>
    </>
  );
}

function PlanHighlight({ plan, goal }: { plan: Plan; goal: Goal }) {
  const { label, value, detail } = describePlan(plan, goal);
  return (
    <section
      aria-label="Seu plano"
      className="mt-8 grid gap-8 rounded-lg bg-brand-deep p-6 text-white sm:p-8 md:grid-cols-[3fr_2fr] md:items-end"
    >
      <div>
        <p className="text-on-deep">{label}</p>
        <p className="mt-1 text-4xl font-bold tracking-tight tabular-nums wrap-anywhere sm:text-5xl">
          {value}
        </p>
        <p className="mt-3 max-w-xl text-on-deep">{detail}</p>
      </div>
      <Progress goal={goal} />
    </section>
  );
}

function Progress({ goal }: { goal: Goal }) {
  const percent = progressPercent(goal.savedCents, goal.targetCents);
  const text = formatPercent(goal.savedCents, goal.targetCents);
  return (
    <div>
      <p className="text-on-deep">Você já alcançou</p>
      <p className="mt-1 text-3xl font-bold tracking-tight tabular-nums">
        {text}
      </p>
      <div
        role="progressbar"
        aria-label="Progresso da meta"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${text}: ${formatMoney(goal.savedCents)} de ${formatMoney(goal.targetCents)}`}
        className="mt-3 h-3 overflow-hidden rounded-full bg-white/20"
      >
        <div
          className="h-full rounded-full bg-mint transition-[width] duration-500 motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function describePlan(plan: Plan, goal: Goal) {
  const deadline = formatDate(goal.deadline);
  switch (plan.status) {
    case "reached":
      return {
        label: "Parabéns",
        value: "Meta atingida",
        detail: `Você guardou ${formatMoney(goal.savedCents)} e alcançou seu objetivo.`,
      };
    case "overdue":
      return {
        label: "O prazo terminou e ainda faltam",
        value: formatMoney(plan.remainingCents),
        detail: `A data limite era ${deadline}. Você pode continuar guardando no seu ritmo.`,
      };
    case "last-month":
      return {
        label: "Falta menos de um mês. Guarde",
        value: formatMoney(plan.remainingCents),
        detail: `É o que falta para alcançar sua meta até ${deadline}.`,
      };
    case "active":
      return {
        label: "Guarde por mês",
        value: formatMoney(plan.monthlyCents),
        detail: `${plan.months === 1 ? "Durante 1 mês" : `Durante ${plan.months} meses`}, para alcançar sua meta até ${deadline}.`,
      };
  }
}

function Figure({ label, cents }: { label: string; cents: number }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold tabular-nums wrap-anywhere">
        {formatMoney(cents)}
      </dd>
    </div>
  );
}
