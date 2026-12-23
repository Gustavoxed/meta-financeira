"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import Link from "next/link";
import { AccountInvite } from "@/components/account-invite";
import { AnimatedMoney } from "@/components/animated-money";
import { ConfirmDelete } from "@/components/confirm-delete";
import { DepositsChart } from "@/components/deposits-chart";
import { EvolutionChart } from "@/components/evolution-chart";
import { LoadError } from "@/components/load-error";
import { PlanHighlight } from "@/components/plan-highlight";
import { today } from "@/lib/dates";
import { deleteGoal, getGoal } from "@/lib/goals";
import { calculatePace } from "@/lib/pace";
import { calculatePlan } from "@/lib/plan";
import { useLoad } from "@/lib/use-load";
import { GoalHeader } from "./goal-header";
import { GoalSimulator } from "./goal-simulator";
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
        <h1 className="font-display text-3xl font-bold tracking-tight">
          Meta não encontrada
        </h1>
        <p className="mt-3 max-w-xl text-muted">
          Ela pode estar em outra conta ou ter sido criada em outro navegador.
        </p>
        <Link
          href="/entrar"
          className="mt-4 inline-block font-semibold text-brand underline underline-offset-4 hover:text-brand-dark"
        >
          Entrar na minha conta
        </Link>
      </div>
    );
  }

  const plan = calculatePlan({ ...goal, today: today() });
  const pace = calculatePace({ ...goal, today: today() });
  return (
    <>
      <GoalHeader goal={goal} onSaved={refresh} />
      <PlanHighlight plan={plan} pace={pace} goal={goal} />
      <dl className="mt-6 grid gap-6 border-y border-line py-6 sm:grid-cols-3">
        <Figure label="Guardado" cents={goal.savedCents} />
        <Figure
          label="Falta"
          cents={plan.status === "reached" ? 0 : plan.remainingCents}
        />
        <Figure label="Objetivo" cents={goal.targetCents} />
      </dl>
      <AccountInvite />
      {plan.status !== "reached" && (
        <GoalSimulator
          goal={goal}
          remainingCents={plan.remainingCents}
          initialPeriod={plan.status === "last-month" ? "day" : "month"}
          onSaved={refresh}
        />
      )}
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

function Figure({ label, cents }: { label: string; cents: number }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold tabular-nums wrap-anywhere">
        <AnimatedMoney cents={cents} />
      </dd>
    </div>
  );
}
