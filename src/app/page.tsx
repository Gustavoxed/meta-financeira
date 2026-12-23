import Link from "next/link";
import { DepositsChart } from "@/components/deposits-chart";
import { EvolutionChart } from "@/components/evolution-chart";
import { PlanHighlight } from "@/components/plan-highlight";
import { VisitTracker } from "@/components/visit-tracker";
import { calculatePlan } from "@/lib/plan";
import { balanceByDay, balanceOn } from "@/lib/progress";
import type { Transaction } from "@/lib/transactions";

// Exemplo com datas fixas, exibido com os mesmos componentes do painel real.
const EXAMPLE_TODAY = "2026-12-20";
const EXAMPLE_TRANSACTIONS: Transaction[] = [
  { id: "8", type: "deposit", cents: 15000, date: "2026-12-18" },
  { id: "7", type: "deposit", cents: 30000, date: "2026-12-05" },
  { id: "6", type: "withdrawal", cents: 10000, date: "2026-11-21" },
  { id: "5", type: "deposit", cents: 45000, date: "2026-11-06" },
  { id: "4", type: "deposit", cents: 25000, date: "2026-10-09" },
  { id: "3", type: "deposit", cents: 40000, date: "2026-09-04" },
  { id: "2", type: "deposit", cents: 35000, date: "2026-08-07" },
  { id: "1", type: "deposit", cents: 40000, date: "2026-07-10" },
];
const EXAMPLE_GOAL = {
  targetCents: 500000,
  savedCents: balanceOn(balanceByDay(EXAMPLE_TRANSACTIONS), EXAMPLE_TODAY),
  deadline: "2027-07-20",
};

const CTA =
  "inline-block rounded-md bg-brand px-6 py-3.5 font-semibold text-white hover:bg-brand-dark";

export default function Home() {
  const plan = calculatePlan({ ...EXAMPLE_GOAL, today: EXAMPLE_TODAY });
  return (
    <main className="flex-1">
      <VisitTracker />

      <div className="bg-ink pb-48 text-white sm:pb-56">
        <div className="mx-auto max-w-4xl px-6 pt-14 sm:pt-20">
          <h1 className="max-w-3xl font-display text-5xl leading-[1.05] font-bold tracking-tight text-balance sm:text-7xl">
            Sua meta tem data.{" "}
            <span className="block text-accent">Quanto guardar por mês?</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-on-ink">
            Diga quanto quer juntar e até quando. A gente faz a conta e refaz a
            cada aporte.
          </p>
          <Link href="/metas" className={`mt-8 ${CTA}`}>
            Criar minha meta
          </Link>
          <p className="mt-3 text-sm text-on-ink">Grátis e sem cadastro.</p>
        </div>
      </div>

      <div className="mx-auto -mt-32 max-w-4xl px-3 sm:-mt-40 sm:px-6">
        <figure className="rounded-xl border border-line bg-background p-4 sm:p-6">
          <figcaption className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4">
            <span className="font-display text-xl font-bold">
              Viagem para Salvador
            </span>
            <span className="text-sm text-muted">Exemplo de painel</span>
          </figcaption>
          <PlanHighlight plan={plan} goal={EXAMPLE_GOAL} />
          <div className="mt-8 grid gap-10 md:grid-cols-2">
            <EvolutionChart
              transactions={EXAMPLE_TRANSACTIONS}
              targetCents={EXAMPLE_GOAL.targetCents}
              today={EXAMPLE_TODAY}
            />
            <DepositsChart
              transactions={EXAMPLE_TRANSACTIONS}
              today={EXAMPLE_TODAY}
            />
          </div>
        </figure>
      </div>

      <section className="mx-auto max-w-4xl px-6 py-20">
        <h2 className="max-w-2xl font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl">
          Atrasou um mês? O plano se ajusta.
        </h2>
        <p className="mt-4 max-w-xl text-lg text-muted">
          Registre o que guardou e o que precisou retirar. O valor mensal muda
          na hora, para você sempre saber o próximo passo.
        </p>
        <Link href="/metas" className={`mt-8 ${CTA}`}>
          Começar agora
        </Link>
      </section>
    </main>
  );
}
