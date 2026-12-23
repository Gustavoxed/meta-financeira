"use client";

import { useState } from "react";
import { DepositsChart } from "@/components/deposits-chart";
import { EvolutionChart } from "@/components/evolution-chart";
import { PlanHighlight } from "@/components/plan-highlight";
import { formatMoneyShort } from "@/lib/money";
import { calculatePlan } from "@/lib/plan";
import { balanceByDay, balanceOn } from "@/lib/progress";
import type { Transaction } from "@/lib/transactions";

// Exemplo com datas fixas, exibido com os mesmos componentes do painel real.
const TODAY = "2026-12-20";
const DEADLINE = "2027-07-20";
const TARGET_CENTS = 500000;
const TRANSACTIONS: Transaction[] = [
  { id: "8", type: "deposit", cents: 15000, date: "2026-12-18" },
  { id: "7", type: "deposit", cents: 30000, date: "2026-12-05" },
  { id: "6", type: "withdrawal", cents: 10000, date: "2026-11-21" },
  { id: "5", type: "deposit", cents: 45000, date: "2026-11-06" },
  { id: "4", type: "deposit", cents: 25000, date: "2026-10-09" },
  { id: "3", type: "deposit", cents: 40000, date: "2026-09-04" },
  { id: "2", type: "deposit", cents: 35000, date: "2026-08-07" },
  { id: "1", type: "deposit", cents: 40000, date: "2026-07-10" },
];
const AMOUNTS = [10000, 25000, 50000];

/** Painel de exemplo em que a pessoa simula aportes. Nada é salvo. */
export function ExamplePanel() {
  const [extraCents, setExtraCents] = useState(0);

  const transactions: Transaction[] =
    extraCents > 0
      ? [
          { id: "extra", type: "deposit", cents: extraCents, date: TODAY },
          ...TRANSACTIONS,
        ]
      : TRANSACTIONS;
  const goal = {
    targetCents: TARGET_CENTS,
    savedCents: balanceOn(balanceByDay(transactions), TODAY),
    deadline: DEADLINE,
  };
  const plan = calculatePlan({ ...goal, today: TODAY });

  return (
    <figure className="rounded-xl border border-line bg-background p-4 sm:p-6">
      <figcaption className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="font-display text-xl font-bold">
          Viagem para Salvador
        </span>
        <span className="text-sm text-muted">Exemplo de painel</span>
      </figcaption>
      <PlanHighlight plan={plan} goal={goal} />
      <div
        role="group"
        aria-label="Simular um aporte no exemplo"
        className="mt-5 flex flex-wrap items-center gap-2"
      >
        <p className="w-full font-medium sm:mr-2 sm:w-auto">
          Experimente guardar mais:
        </p>
        {AMOUNTS.map((cents) => (
          <button
            key={cents}
            type="button"
            disabled={plan.status === "reached"}
            onClick={() => setExtraCents((current) => current + cents)}
            className="btn h-11 rounded-md border border-brand px-4 font-semibold text-brand hover:bg-brand hover:text-white disabled:pointer-events-none disabled:opacity-40"
          >
            + {formatMoneyShort(cents)}
          </button>
        ))}
        {extraCents > 0 && (
          <button
            type="button"
            onClick={() => setExtraCents(0)}
            className="btn h-11 animate-enter rounded-md px-3 font-medium text-muted hover:text-foreground"
          >
            Recomeçar
          </button>
        )}
      </div>
      <div className="mt-8 grid gap-10 md:grid-cols-2">
        <EvolutionChart
          transactions={transactions}
          targetCents={TARGET_CENTS}
          today={TODAY}
        />
        <DepositsChart transactions={transactions} today={TODAY} />
      </div>
    </figure>
  );
}
