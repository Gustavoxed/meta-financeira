import { AnimatedMoney } from "@/components/animated-money";
import { formatDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import type { Pace } from "@/lib/pace";
import type { Plan } from "@/lib/plan";
import { formatPercent, progressPercent } from "@/lib/progress";

type GoalSummary = {
  targetCents: number;
  savedCents: number;
  deadline: string;
};

type PlanHighlightProps = { plan: Plan; pace: Pace | null; goal: GoalSummary };

export function PlanHighlight({ plan, pace, goal }: PlanHighlightProps) {
  const { label, value, detail } = describePlan(plan, goal);
  const others = otherPeriods(plan);
  return (
    <section
      aria-label="Seu plano"
      className="grid gap-8 rounded-lg bg-brand p-6 text-white sm:p-8 md:grid-cols-[3fr_2fr] md:items-end"
    >
      <div>
        <p className="text-on-brand">{label}</p>
        <p className="mt-1 font-display text-4xl font-bold tracking-tight tabular-nums wrap-anywhere sm:text-5xl">
          {typeof value === "number" ? <AnimatedMoney cents={value} /> : value}
        </p>
        <p className="mt-3 max-w-xl text-on-brand">{detail}</p>
        {others.length > 0 && (
          <div className="mt-5">
            <p className="text-sm text-on-brand">Se preferir, guarde</p>
            <ul className="mt-1 flex flex-wrap gap-x-8 gap-y-2">
              {others.map(({ cents, period }) => (
                <li key={period} className="tabular-nums">
                  <span className="text-xl font-semibold">{formatMoney(cents)}</span>{" "}
                  <span className="text-on-brand">{period}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {pace && <PaceNotice pace={pace} />}
      </div>
      <Progress goal={goal} />
    </section>
  );
}

function PaceNotice({ pace }: { pace: Pace }) {
  const { icon, text, detail } = describePace(pace);
  return (
    <div className="mt-5">
      <p className="inline-flex items-baseline gap-2 rounded-md bg-black/30 px-3 py-1.5 font-semibold tabular-nums">
        <span aria-hidden="true">{icon}</span>
        {text}
      </p>
      {detail && <p className="mt-2 max-w-xl text-sm text-on-brand">{detail}</p>}
    </div>
  );
}

function Progress({ goal }: { goal: GoalSummary }) {
  const percent = progressPercent(goal.savedCents, goal.targetCents);
  const text = formatPercent(goal.savedCents, goal.targetCents);
  return (
    <div>
      <p className="text-on-brand">Você já alcançou</p>
      <p className="mt-1 font-display text-3xl font-bold tracking-tight tabular-nums">
        {text}
      </p>
      <div
        role="progressbar"
        aria-label="Progresso da meta"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${text}: ${formatMoney(goal.savedCents)} de ${formatMoney(goal.targetCents)}`}
        className="mt-3 h-3 overflow-hidden rounded-full bg-black/30"
      >
        <div
          className="h-full origin-left animate-grow-x rounded-full bg-accent transition-[width] duration-600 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

/** Os outros ritmos que levam ao mesmo resultado no prazo. */
function otherPeriods(plan: Plan): { cents: number; period: string }[] {
  if (plan.status !== "active" && plan.status !== "last-month") return [];
  // Com uma semana ou menos, o valor semanal seria tudo o que falta.
  const weekly =
    plan.weeks > 1 ? [{ cents: plan.weeklyCents, period: "por semana" }] : [];
  return plan.status === "active"
    ? [...weekly, { cents: plan.dailyCents, period: "por dia" }]
    : weekly;
}

function describePace(pace: Pace) {
  switch (pace.status) {
    case "ahead":
      return {
        icon: "↑",
        text: `${formatMoney(pace.differenceCents)} à frente do planejado`,
      };
    case "on-track":
      return { icon: "✓", text: "Em dia com o planejado" };
    case "behind":
      return {
        icon: "↓",
        text: `${formatMoney(pace.differenceCents)} atrás do planejado`,
        detail: `O plano era já ter ${formatMoney(pace.expectedCents)}. O valor acima já inclui a diferença.`,
      };
  }
}

function describePlan(plan: Plan, goal: GoalSummary) {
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
        value: plan.remainingCents,
        detail: `A data limite era ${deadline}. Você pode continuar guardando no seu ritmo.`,
      };
    case "last-month":
      return plan.days === 1
        ? {
            label: "Último dia. Guarde",
            value: plan.remainingCents,
            detail: `É o que falta para alcançar sua meta até ${deadline}.`,
          }
        : {
            label: "Guarde por dia",
            value: plan.dailyCents,
            detail: `Durante ${plan.days} dias, para alcançar sua meta até ${deadline}.`,
          };
    case "active":
      return {
        label: "Guarde por mês",
        value: plan.monthlyCents,
        detail: `${plan.months === 1 ? "Durante 1 mês" : `Durante ${plan.months} meses`}, para alcançar sua meta até ${deadline}.`,
      };
  }
}
